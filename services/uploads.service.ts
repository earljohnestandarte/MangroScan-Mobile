import * as DocumentPicker from "expo-document-picker";
import { Platform } from "react-native";

import { getLocalFileSize, putFileToUploadUrl, type UploadProgressCallback } from "../src/api/upload";
import * as dronesApi from "../src/api/endpoints/drones";
import * as mediaApi from "../src/api/endpoints/media";
import * as sensorDatasetsApi from "../src/api/endpoints/sensorDatasets";
import type { UploadDataType, UploadRecord } from "../types/domain";

export type { UploadProgressCallback };

function pickDocuments(options: DocumentPicker.DocumentPickerOptions): Promise<DocumentPicker.DocumentPickerResult> {
  if (Platform.OS !== "web" || typeof document === "undefined") return DocumentPicker.getDocumentAsync(options);
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = options.multiple ?? false;
    input.accept = Array.isArray(options.type) ? options.type.join(",") : options.type ?? "";
    input.hidden = true;
    const cancel = () => { input.remove(); resolve({ canceled: true, assets: null }); };
    input.addEventListener("cancel", cancel, { once: true });
    input.addEventListener("change", () => {
      const files = Array.from(input.files ?? []);
      if (!files.length) { cancel(); return; }
      input.remove();
      resolve({ canceled: false, assets: files.map((file) => ({
        uri: URL.createObjectURL(file), file, name: file.name, size: file.size,
        mimeType: file.type || undefined, lastModified: file.lastModified,
      })) });
    }, { once: true });
    document.body.appendChild(input);
    input.click();
  });
}

export async function pickDroneFiles() {
  return pickDocuments({
    multiple: true,
    copyToCacheDirectory: true,
    type: "*/*",
  });
}

const MEDIA_TYPES: UploadDataType[] = ["rgb_image", "field_photo", "video"];
const SENSOR_DATASET_TYPES: UploadDataType[] = ["lidar_point_cloud", "depth_map", "gps_log", "imu_log"];

export function isUploadTypeSupported(dataType: UploadDataType): boolean {
  return MEDIA_TYPES.includes(dataType) || SENSOR_DATASET_TYPES.includes(dataType);
}

export async function listDroneSensors(droneId: string) {
  const { sensors } = await dronesApi.getDrone(droneId);
  return sensors;
}

function fileFormatFromName(fileName: string): string {
  const extension = fileName.split(".").pop();
  return extension ? extension.toUpperCase() : "BIN";
}

export async function pickSrtTelemetryFile() {
  return pickDocuments({
    multiple: false,
    copyToCacheDirectory: true,
    type: "*/*",
  });
}

export async function pickVideoTelemetryFile() {
  return pickDocuments({
    multiple: false,
    copyToCacheDirectory: true,
    type: ["video/*", "video/mp4", "video/quicktime", "*/*"],
  });
}

async function uploadMedia(record: UploadRecord, onProgress?: UploadProgressCallback): Promise<string> {
  const idempotencyKey = `upload-${record.id}`;
  const fileType: "image" | "video" = record.dataType === "video" ? "video" : "image";
  const fileSizeBytes = await getLocalFileSize(record.localUri, record.fileSizeBytes);

  const captureLocation = record.telemetryCoordinates
    ? {
        type: "Point" as const,
        coordinates: [
          record.telemetryCoordinates.longitude,
          record.telemetryCoordinates.latitude,
        ] as [number, number],
      }
    : undefined;

  const metadata = record.srtFileName
    ? {
        srt_file_name: record.srtFileName,
        has_srt_telemetry: true,
        telemetry_points_count: record.telemetryCoordinates?.pointsCount ?? 0,
        altitude_meters: record.telemetryCoordinates?.altitude,
      }
    : undefined;

  const initiated = await mediaApi.initiateMediaUpload(
    record.flightSessionId,
    {
      file_name: record.fileName,
      file_type: fileType,
      mime_type: record.mimeType,
      file_size_bytes: fileSizeBytes,
      capture_location: captureLocation,
      metadata,
    },
    idempotencyKey
  );

  await putFileToUploadUrl(record.localUri, initiated.upload_url, record.mimeType, onProgress);
  const completed = await mediaApi.completeMediaUpload(initiated.upload_id, idempotencyKey);
  return completed.media_asset_id;
}

async function uploadSensorDataset(record: UploadRecord, onProgress?: UploadProgressCallback): Promise<void> {
  if (!record.sensorId) {
    throw new Error("Select a sensor before uploading this dataset.");
  }
  const idempotencyKey = `upload-${record.id}`;
  const fileSizeBytes = await getLocalFileSize(record.localUri, record.fileSizeBytes);

  const initiated = await sensorDatasetsApi.initiateSensorDatasetUpload(
    record.flightSessionId,
    {
      file_name: record.fileName,
      dataset_type: record.dataType as "lidar_point_cloud" | "depth_map" | "gps_log" | "imu_log",
      file_format: fileFormatFromName(record.fileName),
      sensor_id: record.sensorId,
      file_size_bytes: fileSizeBytes,
    },
    idempotencyKey
  );

  await putFileToUploadUrl(record.localUri, initiated.upload_url, record.mimeType, onProgress);
  await sensorDatasetsApi.completeSensorDatasetUpload(initiated.upload_id, idempotencyKey);
}

export async function uploadRecord(record: UploadRecord, onProgress?: UploadProgressCallback): Promise<string | undefined> {
  if (MEDIA_TYPES.includes(record.dataType)) return uploadMedia(record, onProgress);
  if (SENSOR_DATASET_TYPES.includes(record.dataType)) { await uploadSensorDataset(record, onProgress); return undefined; }
  throw new Error("This data type isn't supported by the backend yet — kept as a local-only record.");
}
