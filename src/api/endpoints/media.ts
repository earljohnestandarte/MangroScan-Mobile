import { apiRequest } from "../client";
import type { GeoJsonPoint } from "../types";

export interface InitiateMediaUploadPayload {
  file_name: string;
  file_type: "image" | "video";
  mime_type: string;
  file_size_bytes: number;
  capture_location?: GeoJsonPoint;
  captured_at?: string;
  metadata?: Record<string, unknown>;
}

export interface InitiateUploadResponseWire {
  upload_id: string;
  storage_key: string;
  upload_url: string;
}

export interface MediaAssetResourceWire {
  media_asset_id: string;
  flight_session_id: string;
  uploaded_by_user_id: string;
  file_name: string;
  file_type: string;
  mime_type: string;
  file_size_bytes: number;
  quality_status: string;
  processing_status: string;
  created_at: string;
  updated_at: string;
}

export function initiateMediaUpload(flightSessionId: string, payload: InitiateMediaUploadPayload, idempotencyKey: string) {
  return apiRequest<InitiateUploadResponseWire>(`/flights/${flightSessionId}/media/uploads`, {
    method: "POST",
    body: payload,
    idempotencyKey,
  });
}

export function completeMediaUpload(uploadId: string, idempotencyKey: string) {
  return apiRequest<MediaAssetResourceWire>(`/media/uploads/${uploadId}/complete`, {
    method: "POST",
    idempotencyKey,
  });
}
