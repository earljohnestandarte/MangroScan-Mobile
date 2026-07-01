import type { AppSettings, ChecklistRecord, FieldUser, FlightSession, Mission, SyncQueueItem, UploadRecord, ValidationRecord } from "../types/domain";

export const currentUser: FieldUser = {
  id: "USR-02",
  fullName: "Paolo Reyes",
  role: "Drone Operator",
  organization: "MangroScan Field Team",
  email: "paolo.r@mangroscan.ph"
};

export const missionsSeed: Mission[] = [
  {
    id: "mission-01",
    serverId: "srv-mission-01",
    code: "MSN-2026-014",
    title: "SIIT Mangrove Baseline Survey",
    siteName: "SIIT Coastal Mangrove Plot A",
    siteCode: "SIT-SIIT-A",
    siteLocation: "Surigao City, Surigao del Norte",
    centerCoordinates: "9.7864, 125.4882",
    objective: "Capture RGB, GPS, and LiDAR data for baseline tree detection and canopy height estimation.",
    status: "in_progress",
    plannedStart: "2026-07-02 06:30",
    plannedEnd: "2026-07-02 11:30",
    assignedDrone: "DJI-MG-01 Bakawan One",
    assignedSensors: ["RGB mapping camera", "LiDAR/depth sensor", "RTK GPS/IMU"],
    assignedPilot: "Paolo Reyes",
    assignedValidator: "Ana Lim",
    coverageTarget: 16,
    coverageCompleted: 9.8,
    syncStatus: "synced",
    offlineAvailable: true,
    notes: "Prioritize Plot A-03 while tide is low. Watch wind gusts near the outer fringe."
  },
  {
    id: "mission-02",
    serverId: "srv-mission-02",
    code: "MSN-2026-015",
    title: "Rhizophora Zone Validation",
    siteName: "SIIT Coastal Mangrove Plot B",
    siteCode: "SIT-SIIT-B",
    siteLocation: "Surigao City, Surigao del Norte",
    centerCoordinates: "9.7921, 125.4818",
    objective: "Ground-truth low-confidence species predictions and record measured canopy height samples.",
    status: "planned",
    plannedStart: "2026-07-05 07:00",
    plannedEnd: "2026-07-05 10:00",
    assignedDrone: "DJI-MG-02 Pagatpat Two",
    assignedSensors: ["RGB mapping camera", "GPS/IMU"],
    assignedPilot: "Carlo Dizon",
    assignedValidator: "Ana Lim",
    coverageTarget: 8,
    coverageCompleted: 0,
    syncStatus: "synced",
    offlineAvailable: true,
    notes: "Validation markers preloaded for Plots B-01 and B-02."
  },
  {
    id: "mission-03",
    serverId: "srv-mission-03",
    code: "MSN-2026-011",
    title: "Canopy Height Survey Mission",
    siteName: "SIIT Estuarine Restoration Block",
    siteCode: "SIT-SIIT-C",
    siteLocation: "Surigao City, Surigao del Norte",
    centerCoordinates: "9.8017, 125.4773",
    objective: "Postponed LiDAR survey for height and estimated age approximation.",
    status: "postponed",
    plannedStart: "2026-07-08 06:00",
    plannedEnd: "2026-07-08 09:00",
    assignedDrone: "DJI-MG-01 Bakawan One",
    assignedSensors: ["LiDAR/depth sensor", "RTK GPS/IMU"],
    assignedPilot: "Paolo Reyes",
    assignedValidator: "Leah Ramos",
    coverageTarget: 10,
    coverageCompleted: 0,
    syncStatus: "pending_sync",
    offlineAvailable: true,
    notes: "Postponed due to wind threshold. New planned date already queued for sync."
  }
];

export const flightSessionsSeed: FlightSession[] = [
  {
    id: "flight-01",
    missionId: "mission-01",
    code: "FS-SIIT-001",
    drone: "DJI-MG-01 Bakawan One",
    pilot: "Paolo Reyes",
    plannedAltitude: 80,
    takeoffLocation: "9.7860, 125.4879",
    landingLocation: "9.7862, 125.4881",
    startedAt: "2026-07-02 06:42",
    durationMinutes: 46,
    status: "flying",
    qualityStatus: "pending",
    environmentLog: "Wind 9 km/h · 29°C · humidity 82% · visibility good",
    notes: "RTK fixed; sortie 2 of 3.",
    syncStatus: "pending_sync"
  },
  {
    id: "flight-02",
    missionId: "mission-01",
    code: "FS-SIIT-000",
    drone: "DJI-MG-01 Bakawan One",
    pilot: "Paolo Reyes",
    plannedAltitude: 85,
    takeoffLocation: "9.7860, 125.4879",
    landingLocation: "9.7862, 125.4881",
    startedAt: "2026-07-01 06:10",
    endedAt: "2026-07-01 07:02",
    durationMinutes: 52,
    status: "completed",
    qualityStatus: "acceptable",
    environmentLog: "Wind 7 km/h · RGB and LiDAR synchronized",
    notes: "RGB Dataset Batch 001 captured successfully.",
    syncStatus: "synced"
  }
];

export const checklistSeed: ChecklistRecord[] = [
  {
    id: "chk-001",
    missionId: "mission-01",
    flightSessionId: "flight-01",
    type: "pre-flight",
    checkedBy: "Paolo Reyes",
    checkedAt: "2026-07-02 06:20",
    overallStatus: "passed",
    remarks: "All systems mission-ready.",
    syncStatus: "synced",
    items: []
  },
  {
    id: "chk-002",
    missionId: "mission-03",
    flightSessionId: "flight-03",
    type: "pre-flight",
    checkedBy: "Carlo Dizon",
    checkedAt: "2026-06-28 05:42",
    overallStatus: "failed",
    remarks: "Wind gusts exceed threshold. Flight cannot proceed.",
    syncStatus: "failed",
    items: []
  }
];

export const uploadSeed: UploadRecord[] = [
  {
    id: "upl-001",
    missionId: "mission-01",
    flightSessionId: "flight-02",
    dataType: "rgb_image",
    fileName: "RGB Dataset Batch 001.zip",
    fileSize: "8.4 GB",
    mimeType: "application/zip",
    localUri: "file:///mangroscan/rgb/SIIT_batch_001.zip",
    qualityStatus: "acceptable",
    notes: "RGB image set for Plot A.",
    progress: 100,
    syncStatus: "synced",
    createdAt: "2026-07-01 08:10"
  },
  {
    id: "upl-002",
    missionId: "mission-01",
    flightSessionId: "flight-01",
    dataType: "gps_log",
    fileName: "GPS Log SIIT Flight 001.csv",
    fileSize: "38 MB",
    mimeType: "text/csv",
    localUri: "file:///mangroscan/logs/gps_siit_001.csv",
    qualityStatus: "pending",
    notes: "Queued after weak signal at field station.",
    progress: 42,
    syncStatus: "failed",
    errorMessage: "Network loss during upload.",
    createdAt: "2026-07-02 08:14"
  }
];

export const validationSeed: ValidationRecord[] = [
  {
    id: "val-local-001",
    missionId: "mission-02",
    siteName: "SIIT Coastal Mangrove Plot B",
    monitoringPlot: "B-02",
    species: "Rhizophora mucronata",
    measuredHeight: "7.8 m",
    ageNotes: "Estimated age range 9–13 years based on local growth model.",
    healthStatus: "Healthy crown, minor leaf yellowing",
    gpsLocation: "9.7920, 125.4819",
    remarks: "Matches predicted Rhizophora zone.",
    syncStatus: "local_only",
    createdAt: "2026-07-01 15:20"
  }
];

export const syncQueueSeed: SyncQueueItem[] = [
  {
    localId: "outbox-001",
    entityType: "upload",
    operationType: "upload",
    entityPayload: { uploadId: "upl-002", fileName: "GPS Log SIIT Flight 001.csv" },
    syncStatus: "failed",
    retryCount: 1,
    errorMessage: "Network loss during upload.",
    createdAt: "2026-07-02 08:14",
    updatedAt: "2026-07-02 08:16"
  },
  {
    localId: "outbox-002",
    entityType: "flight_session",
    operationType: "update",
    entityPayload: { flightId: "flight-01", status: "flying" },
    syncStatus: "pending_sync",
    retryCount: 0,
    createdAt: "2026-07-02 06:44",
    updatedAt: "2026-07-02 06:44"
  }
];

export const settingsSeed: AppSettings = {
  appMode: "mock",
  autoSync: true,
  lastSyncAt: "2026-07-02 08:05",
  storageUsageLabel: "1.8 GB local field cache"
};

export const checklistTemplate = [
  { key: "battery_ok", label: "Battery OK" },
  { key: "weather_ok", label: "Weather OK" },
  { key: "gps_ok", label: "GPS OK" },
  { key: "camera_ok", label: "Camera OK" },
  { key: "lidar_depth_ok", label: "LiDAR/depth sensor OK" },
  { key: "storage_ok", label: "Storage OK" },
  { key: "body_ok", label: "Propellers/body condition OK" },
  { key: "takeoff_safe", label: "Takeoff area safe" },
  { key: "route_verified", label: "Mission route verified" },
  { key: "rth_checked", label: "Emergency return-to-home checked" }
];
