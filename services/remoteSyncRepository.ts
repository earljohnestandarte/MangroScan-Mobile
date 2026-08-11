import type {
  ChecklistRecord,
  FlightSession,
  SyncQueueItem,
  UploadRecord,
  ValidationRecord,
} from "../types/domain";
import { buildStoragePath } from "./fileStorageService";
import { offlineDatabase } from "./offlineDatabase";
import { uploadResumable } from "./resumableUploadService";
import { supabase } from "./supabaseClient";
import { conflictMessage } from "./syncPolicy";

interface SyncResult {
  serverId?: string;
  serverUpdatedAt?: string;
  conflict?: string;
  mediaState?: UploadRecord["mediaState"];
  readinessBlockCode?: string;
  readinessBlockMessage?: string;
}

type RpcEnvelope = {
  status?: string;
  message?: string;
  record?: Record<string, unknown>;
};

function booleanResponse(record: ChecklistRecord, key: string): boolean {
  return record.items.find((item) => item.key === key)?.value === "pass";
}

async function accessToken(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw error ?? new Error("Your session has expired. Sign in again.");
  const expiresSoon = (data.session.expires_at ?? 0) * 1000 - Date.now() < 60_000;
  if (!expiresSoon) return data.session.access_token;
  const refreshed = await supabase.auth.refreshSession();
  if (refreshed.error || !refreshed.data.session) {
    throw refreshed.error ?? new Error("Your session could not be refreshed.");
  }
  return refreshed.data.session.access_token;
}

function unwrapRpc(value: unknown): SyncResult {
  const result = (value ?? {}) as RpcEnvelope;
  const conflict = conflictMessage(value);
  if (conflict) return { conflict };
  const row = result.record ?? {};
  return {
    serverId: String(
      row.checklist_id ?? row.flight_session_id ?? row.media_id ?? row.ground_truth_id ?? ""
    ) || undefined,
    serverUpdatedAt: typeof row.updated_at === "string" ? row.updated_at : undefined,
    mediaState: typeof row.processing_status === "string"
      ? row.processing_status as UploadRecord["mediaState"]
      : undefined,
    readinessBlockCode: typeof row.readiness_block_code === "string" ? row.readiness_block_code : undefined,
    readinessBlockMessage: typeof row.readiness_block_message === "string" ? row.readiness_block_message : undefined,
  };
}

async function syncChecklist(record: ChecklistRecord): Promise<SyncResult> {
  const payload = {
    client_generated_id: record.localId,
    flight_session_id: record.flightSessionId,
    template_id: record.templateId ?? "",
    checklist_type: record.type,
    battery_ok: booleanResponse(record, "battery_ok"),
    weather_ok: booleanResponse(record, "weather_ok"),
    gps_ok: booleanResponse(record, "gps_ok"),
    camera_ok: booleanResponse(record, "camera_ok"),
    depth_sensor_ok: booleanResponse(record, "depth_sensor_ok"),
    storage_ok: booleanResponse(record, "storage_ok"),
    overall_status: record.overallStatus,
    remarks: record.remarks,
    responses: record.items,
    base_server_updated_at: record.serverUpdatedAt ?? "",
  };
  const { data, error } = await supabase.rpc("upsert_mobile_flight_checklist", {
    p_payload: JSON.parse(JSON.stringify(payload)),
  });
  if (error) throw error;
  return unwrapRpc(data);
}

async function syncFlight(record: FlightSession): Promise<SyncResult> {
  const { data, error } = await supabase.rpc("transition_mobile_flight", {
    p_payload: {
      flight_session_id: record.serverId,
      next_status: record.status,
      expected_revision: record.revision,
      notes: record.notes,
      client_updated_at: record.localUpdatedAt,
    },
  });
  if (error) throw error;
  return unwrapRpc(data);
}

async function syncMedia(
  userId: string,
  organization: string,
  record: UploadRecord
): Promise<SyncResult> {
  const storagePath = record.storagePath ?? buildStoragePath({
    organization,
    missionId: record.missionId,
    flightSessionId: record.flightSessionId,
    userId,
    localId: record.localId,
    fileName: record.fileName,
  });
  await offlineDatabase.updateUploadProgress(userId, record.localId, record.progress, "uploading", storagePath);
  await uploadResumable({
    uri: record.persistentUri,
    fileName: record.fileName,
    mimeType: record.mimeType,
    storagePath,
    accessToken: await accessToken(),
    onProgress: (progress) => {
      void offlineDatabase.updateUploadProgress(userId, record.localId, progress, "uploading", storagePath);
    },
  });
  const { data, error } = await supabase.rpc("register_mobile_media_asset", {
    p_payload: {
      client_generated_id: record.localId,
      flight_session_id: record.flightSessionId,
      sensor_id: record.sensorId ?? "",
      storage_path: storagePath,
      file_name: record.fileName,
      file_type: record.dataType,
      mime_type: record.mimeType,
      captured_at: record.createdAt,
      latitude: record.captureLatitude ?? "",
      longitude: record.captureLongitude ?? "",
      altitude_m: record.captureAltitudeMeters ?? "",
      location_accuracy_m: record.captureAccuracyMeters ?? "",
      location_captured_at: record.locationCapturedAt ?? record.createdAt,
      location_source: record.locationSource ?? "",
      quality_status: record.qualityStatus,
      file_size_bytes: record.fileSizeBytes,
      checksum_sha256: record.checksumSha256 ?? "",
      metadata: {
        notes: record.notes,
        mobile_local_id: record.localId,
        capture_latitude: record.captureLatitude ?? null,
        capture_longitude: record.captureLongitude ?? null,
        location_accuracy_m: record.captureAccuracyMeters ?? null,
        location_captured_at: record.locationCapturedAt ?? record.createdAt,
        location_source: record.locationSource ?? null,
      },
    },
  });
  if (error) throw error;
  return unwrapRpc(data);
}

async function syncValidation(
  userId: string,
  organization: string,
  record: ValidationRecord
): Promise<SyncResult> {
  let photoPath = record.photoStoragePath ?? "";
  if (record.fieldPhotoPersistentUri) {
    if (!record.flightSessionId) throw new Error("A flight session is required to upload the field photo.");
    photoPath = photoPath || buildStoragePath({
      organization,
      missionId: record.missionId,
      flightSessionId: record.flightSessionId,
      userId,
      localId: record.localId,
      fileName: record.fieldPhotoFileName ?? `field-photo-${record.localId}.jpg`,
    });
    await uploadResumable({
      uri: record.fieldPhotoPersistentUri,
      fileName: record.fieldPhotoFileName ?? `field-photo-${record.localId}.jpg`,
      mimeType: record.fieldPhotoMimeType ?? "image/jpeg",
      storagePath: photoPath,
      accessToken: await accessToken(),
    });
  }
  const { data, error } = await supabase.rpc("upsert_mobile_ground_truth_record", {
    p_payload: {
      client_generated_id: record.localId,
      validation_session_id: record.validationSessionId,
      species_id: record.speciesId ?? "",
      field_code: record.fieldCode,
      longitude: record.longitude,
      latitude: record.latitude,
      height_m: record.measuredHeight ?? "",
      estimated_age_years: record.estimatedAgeYears ?? "",
      health_status: record.healthStatus,
      photo_path: photoPath,
      age_notes: record.ageNotes,
      notes: record.remarks,
      recorded_at: record.createdAt,
      base_server_updated_at: record.serverUpdatedAt ?? "",
    },
  });
  if (error) throw error;
  return unwrapRpc(data);
}

export const remoteSyncRepository = {
  async syncItem(
    userId: string,
    organization: string,
    item: SyncQueueItem
  ): Promise<SyncResult> {
    if (item.entityType === "checklist") return syncChecklist(item.payload as unknown as ChecklistRecord);
    if (item.entityType === "flight_session") return syncFlight(item.payload as unknown as FlightSession);
    if (item.entityType === "media") return syncMedia(userId, organization, item.payload as unknown as UploadRecord);
    return syncValidation(userId, organization, item.payload as unknown as ValidationRecord);
  },
};
