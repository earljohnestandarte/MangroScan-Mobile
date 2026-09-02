import { apiRequest } from "../client";
import type { InitiateUploadResponseWire } from "./media";

export interface InitiateSensorDatasetUploadPayload {
  file_name: string;
  dataset_type: "lidar_point_cloud" | "depth_map" | "gps_log" | "imu_log";
  file_format: string;
  sensor_id: string;
  file_size_bytes: number;
}

export interface SensorDatasetResourceWire {
  sensor_dataset_id: string;
  flight_session_id: string;
  sensor_id: string;
  dataset_type: string;
  file_name: string;
  file_format: string;
  quality_status: string;
  created_at: string;
  updated_at: string;
}

export function initiateSensorDatasetUpload(flightSessionId: string, payload: InitiateSensorDatasetUploadPayload, idempotencyKey: string) {
  return apiRequest<InitiateUploadResponseWire>(`/flights/${flightSessionId}/sensor-datasets/uploads`, {
    method: "POST",
    body: payload,
    idempotencyKey,
  });
}

export function completeSensorDatasetUpload(uploadId: string, idempotencyKey: string) {
  return apiRequest<SensorDatasetResourceWire>(`/sensor-datasets/uploads/${uploadId}/complete`, {
    method: "POST",
    idempotencyKey,
  });
}
