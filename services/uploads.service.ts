import * as DocumentPicker from "expo-document-picker";

import { getLocalFileSize, putFileToUploadUrl } from "../src/api/upload";
import * as dronesApi from "../src/api/endpoints/drones";
import * as mediaApi from "../src/api/endpoints/media";
import * as sensorDatasetsApi from "../src/api/endpoints/sensorDatasets";
import type { UploadDataType, UploadRecord } from "../types/domain";

export async function pickDroneFiles() {
  return DocumentPicker.getDocumentAsync({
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

async function uploadMedia(record: UploadRecord): Promise<string> {
  const idempotencyKey = `upload-${record.id}`;
  const fileType: "image" | "video" = record.dataType === "video" ? "video" : "image";
  const fileSizeBytes = getLocalFileSize(record.localUri);

  const initiated = await mediaApi.initiateMediaUpload(
    record.flightSessionId,
    {
      file_name: record.fileName,
      file_type: fileType,
      mime_type: record.mimeType,
      file_size_bytes: fileSizeBytes,
    },
    idempotencyKey
  );

  await putFileToUploadUrl(record.localUri, initiated.upload_url, record.mimeType);
  const completed = await mediaApi.completeMediaUpload(initiated.upload_id, idempotencyKey);
  return completed.media_asset_id;
}

async function uploadSensorDataset(record: UploadRecord): Promise<void> {
  if (!record.sensorId) {
    throw new Error("Select a sensor before uploading this dataset.");
  }
  const idempotencyKey = `upload-${record.id}`;
  const fileSizeBytes = getLocalFileSize(record.localUri);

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

  await putFileToUploadUrl(record.localUri, initiated.upload_url, record.mimeType);
  await sensorDatasetsApi.completeSensorDatasetUpload(initiated.upload_id, idempotencyKey);
}

export async function uploadRecord(record: UploadRecord): Promise<string | undefined> {
  if (MEDIA_TYPES.includes(record.dataType)) return uploadMedia(record);
  if (SENSOR_DATASET_TYPES.includes(record.dataType)) { await uploadSensorDataset(record); return undefined; }
  throw new Error("This data type isn't supported by the backend yet — kept as a local-only record.");
}
