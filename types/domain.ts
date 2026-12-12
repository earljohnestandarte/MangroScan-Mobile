export type UserRole = "System Administrator" | "Researcher" | "Environmental Specialist" | "Drone Operator";

export type MissionStatus =
  | "planned"
  | "in_progress"
  | "postponed"
  | "rescheduled"
  | "completed"
  | "cancelled"
  | "failed";

export type FlightStatus = "planned" | "flying" | "completed" | "aborted" | "failed";
export type QualityStatus = "pending" | "acceptable" | "rejected" | "needs_recapture";
export type ChecklistType = "pre-flight" | "post-flight";
export type ChecklistStatus = "passed" | "failed" | "conditional" | "pending";
export type SyncStatus = "synced" | "pending_sync" | "syncing" | "failed" | "conflict" | "local_only";
export type OperationType = "create" | "update" | "delete" | "upload";
export type EntityType = "checklist" | "flight_session" | "upload" | "validation_record" | "mission_note";

export type UploadDataType =
  | "rgb_image"
  | "video"
  | "lidar_point_cloud"
  | "depth_map"
  | "gps_log"
  | "imu_log"
  | "photogrammetry_product"
  | "field_photo"
  | "supporting_document";

export interface FieldUser {
  id: string;
  fullName: string;
  role: UserRole;
  organization: string;
  email: string;
  permissions?: string[];
}

export interface Mission {
  id: string;
  serverId?: string;
  code: string;
  title: string;
  siteName: string;
  siteCode: string;
  siteLocation: string;
  centerCoordinates: string;
  objective: string;
  status: MissionStatus;
  plannedStart: string;
  plannedEnd: string;
  assignedDrone: string;
  assignedSensors: string[];
  assignedPilot: string;
  assignedValidator: string;
  coverageTarget: number;
  coverageCompleted: number;
  syncStatus: SyncStatus;
  offlineAvailable: boolean;
  notes: string;
}

export interface FlightSession {
  id: string;
  missionId: string;
  code: string;
  drone: string;
  droneId?: string;
  pilot: string;
  flightMode?: "manual" | "autonomous";
  plannedAltitude: number;
  takeoffLocation: string;
  landingLocation: string;
  startedAt?: string;
  endedAt?: string;
  durationMinutes?: number;
  status: FlightStatus;
  qualityStatus: QualityStatus;
  notes: string;
  syncStatus: SyncStatus;
}

export interface ChecklistItemState {
  key: string;
  label: string;
  value: "pass" | "fail" | "na" | "unanswered";
}

export interface ChecklistRecord {
  id: string;
  missionId: string;
  flightSessionId: string;
  type: ChecklistType;
  checkedBy: string;
  checkedAt: string;
  overallStatus: ChecklistStatus;
  remarks: string;
  items: ChecklistItemState[];
  syncStatus: SyncStatus;
}

export interface TelemetryCoordinates {
  latitude: number;
  longitude: number;
  altitude?: number;
  pointsCount?: number;
}

export interface UploadRecord {
  id: string;
  missionId: string;
  flightSessionId: string;
  dataType: UploadDataType;
  sensorId?: string;
  fileName: string;
  fileSize: string;
  fileSizeBytes?: number;
  mimeType: string;
  localUri: string;
  qualityStatus: QualityStatus;
  notes: string;
  progress: number;
  syncStatus: SyncStatus;
  errorMessage?: string;
  createdAt: string;
  mediaAssetId?: string;
  processingStatus?: "idle" | "queued" | "running" | "completed" | "failed";
  processingError?: string;

  // Drone video companion .SRT telemetry fields for mapping
  srtFileName?: string;
  srtFileSize?: string;
  srtLocalUri?: string;
  telemetryCoordinates?: TelemetryCoordinates;
}

export interface ValidationRecord {
  id: string;
  missionId: string;
  siteName: string;
  monitoringPlot: string;
  species: string;
  measuredHeight: string;
  ageNotes: string;
  healthStatus: string;
  gpsLocation: string;
  fieldPhotoUri?: string;
  remarks: string;
  syncStatus: SyncStatus;
  createdAt: string;
}

export interface SyncQueueItem {
  localId: string;
  serverId?: string;
  entityType: EntityType;
  entityPayload: unknown;
  operationType: OperationType;
  syncStatus: SyncStatus;
  retryCount: number;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  lastSyncedAt?: string;
}

export interface AppSettings {
  appMode: "mock" | "api";
  autoSync: boolean;
  lastSyncAt?: string;
  storageUsageLabel: string;
}
