export type AppRole =
  | "system_administrator"
  | "researcher"
  | "drone_operator"
  | "environmental_specialist";

export type MissionStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "changes_requested"
  | "in_progress"
  | "completed"
  | "cancelled";

export type FlightStatus =
  | "draft"
  | "available_for_download"
  | "downloaded"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled"
  | "failed";

export type QualityStatus =
  | "pending"
  | "acceptable"
  | "rejected"
  | "needs_recapture";

export type ChecklistType = "pre_flight" | "post_flight";
export type ChecklistStatus = "passed" | "failed" | "conditional";
export type ChecklistValue = "pass" | "fail" | "na";

export type SyncStatus =
  | "local_only"
  | "pending"
  | "syncing"
  | "synced"
  | "failed"
  | "conflict";

export type OperationType = "create" | "update" | "upload";
export type EntityType =
  | "checklist"
  | "flight_session"
  | "media"
  | "validation_record";

export type MediaState =
  | "captured_local"
  | "queued"
  | "uploading"
  | "uploaded"
  | "not_ready"
  | "blocked"
  | "ready_for_processing"
  | "upload_failed";

export type UploadDataType = "rgb_image" | "video" | "field_photo";

export interface FieldUser {
  id: string;
  fullName: string;
  role: AppRole;
  organization: string;
  email: string;
  permissions: string[];
  status: string;
}

export interface TeamAssignment {
  userId: string;
  displayName: string;
  email: string;
  teamRole: string;
}

export interface DroneAssignment {
  droneId: string;
  assetCode: string;
  name: string;
  manufacturer?: string;
  model?: string;
  status: string;
}

export interface SensorAssignment {
  sensorId: string;
  assetCode: string;
  name: string;
  sensorType: string;
  status: string;
}

export interface BatteryAssignment {
  batteryId: string;
  assetCode: string;
  healthPercent?: number;
  cycleCount: number;
  status: string;
}

export interface Mission {
  id: string;
  serverId: string;
  code: string;
  title: string;
  siteId: string;
  siteName: string;
  siteCode: string;
  siteLocation: string;
  centerCoordinates: string;
  objective: string;
  status: MissionStatus;
  priority: string;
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
  accessNotes: string;
  team: TeamAssignment[];
  drones: DroneAssignment[];
  sensors: SensorAssignment[];
  batteries: BatteryAssignment[];
  downloadedAt?: string;
  serverUpdatedAt: string;
  localUpdatedAt?: string;
  lastSyncedAt?: string;
  missionRevision: number;
  updateAvailable?: boolean;
}

export interface EnvironmentLog {
  recordedAt: string;
  weatherCondition: string;
  windSpeedMps?: number;
  temperatureC?: number;
  humidityPercent?: number;
  visibilityStatus?: string;
  notes?: string;
}

export interface FlightSession {
  id: string;
  serverId: string;
  missionId: string;
  code: string;
  droneId?: string;
  drone: string;
  pilotUserId?: string;
  pilot: string;
  plannedAltitude: number;
  objective: string;
  revision: number;
  approvedRevision?: number;
  downloadRevision?: number;
  downloadedAt?: string;
  plannedStart?: string;
  takeoffLocation: string;
  landingLocation: string;
  startedAt?: string;
  endedAt?: string;
  durationMinutes?: number;
  status: FlightStatus;
  qualityStatus: QualityStatus;
  reviewStatus: string;
  reviewNotes?: string;
  requestedChanges?: string;
  rejectionReason?: string;
  environmentLog: string;
  environmentLogs: EnvironmentLog[];
  notes: string;
  serverUpdatedAt: string;
  localUpdatedAt?: string;
  lastSyncedAt?: string;
  syncStatus: SyncStatus;
  lastSyncError?: string;
}

export interface ChecklistTemplateItem {
  key: string;
  label: string;
  required: boolean;
}

export interface ChecklistTemplate {
  id: string;
  organizationId: string;
  type: ChecklistType;
  code: string;
  name: string;
  version: number;
  items: ChecklistTemplateItem[];
  updatedAt: string;
}

export interface ChecklistItemState extends ChecklistTemplateItem {
  value: ChecklistValue;
  note?: string;
}

export interface ChecklistRecord {
  localId: string;
  serverId?: string;
  missionId: string;
  flightSessionId: string;
  templateId?: string;
  type: ChecklistType;
  checkedBy: string;
  checkedAt: string;
  overallStatus: ChecklistStatus;
  remarks: string;
  items: ChecklistItemState[];
  updatedAt: string;
  serverUpdatedAt?: string;
  syncStatus: SyncStatus;
  lastSyncError?: string;
}

export interface UploadRecord {
  localId: string;
  serverId?: string;
  missionId: string;
  flightSessionId: string;
  sensorId?: string;
  dataType: UploadDataType;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  localUri: string;
  persistentUri: string;
  checksumSha256?: string;
  storagePath?: string;
  captureLatitude?: number;
  captureLongitude?: number;
  captureAccuracyMeters?: number;
  captureAltitudeMeters?: number;
  locationCapturedAt?: string;
  locationSource?: "device_gps" | "manual";
  qualityStatus: QualityStatus;
  notes: string;
  progress: number;
  mediaState: MediaState;
  syncStatus: SyncStatus;
  errorMessage?: string;
  readinessBlockCode?: string;
  readinessBlockMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SpeciesReference {
  speciesId: string;
  scientificName: string;
  commonName?: string;
  localName?: string;
}

export interface ValidationSessionOption {
  id: string;
  missionId: string;
  flightSessionId?: string;
  plotId?: string;
  plotCode?: string;
  name: string;
  status: string;
  validationMethod?: string;
  validationDate?: string;
  assignedTo?: string;
  updatedAt: string;
}

export interface ValidationRecord {
  localId: string;
  serverId?: string;
  missionId: string;
  validationSessionId: string;
  flightSessionId?: string;
  siteName: string;
  monitoringPlot: string;
  fieldCode: string;
  speciesId?: string;
  species: string;
  measuredHeight?: number;
  estimatedAgeYears?: number;
  ageNotes: string;
  healthStatus: string;
  latitude: number;
  longitude: number;
  fieldPhotoUri?: string;
  fieldPhotoPersistentUri?: string;
  fieldPhotoFileName?: string;
  fieldPhotoMimeType?: string;
  photoStoragePath?: string;
  remarks: string;
  syncStatus: SyncStatus;
  lastSyncError?: string;
  createdAt: string;
  updatedAt: string;
  serverUpdatedAt?: string;
}

export interface SyncQueueItem {
  id: string;
  entityType: EntityType;
  entityLocalId: string;
  entityServerId?: string;
  operation: OperationType;
  payload: Record<string, unknown>;
  dedupeKey: string;
  syncStatus: SyncStatus;
  retryCount: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
  lastSyncedAt?: string;
}

export interface AppSettings {
  autoSync: boolean;
  lastSyncAt?: string;
  storageUsageLabel: string;
  syncInProgress: boolean;
  lastSyncError?: string;
}

export interface MissionPackage {
  mission: Mission;
  flights: FlightSession[];
  checklistTemplates: ChecklistTemplate[];
  checklists: ChecklistRecord[];
  validationSessions: ValidationSessionOption[];
  species: SpeciesReference[];
}

export interface RemoteMissionPackage extends MissionPackage {
  raw: Record<string, unknown>;
}

export interface SyncSummary {
  startedAt: string;
  completedAt: string;
  processed: number;
  succeeded: number;
  failed: number;
  conflicts: number;
}
