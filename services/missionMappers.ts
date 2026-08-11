import type {
  BatteryAssignment,
  ChecklistItemState,
  ChecklistRecord,
  ChecklistTemplate,
  DroneAssignment,
  EnvironmentLog,
  FlightSession,
  Mission,
  RemoteMissionPackage,
  SensorAssignment,
  SpeciesReference,
  TeamAssignment,
  ValidationSessionOption,
} from "../types/domain";

type JsonRecord = Record<string, unknown>;

function record(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as JsonRecord
    : {};
}

function records(value: unknown): JsonRecord[] {
  return Array.isArray(value) ? value.map(record) : [];
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function optionalText(value: unknown): string | undefined {
  const result = text(value);
  return result || undefined;
}

function numberValue(value: unknown, fallback = 0): number {
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
}

function locationLabel(site: JsonRecord): string {
  return [
    text(site.barangay),
    text(site.city_municipality),
    text(site.province),
    text(site.country),
  ].filter(Boolean).join(", ");
}

function mapTeam(value: unknown): TeamAssignment[] {
  return records(value).map((row) => ({
    userId: text(row.user_id),
    displayName: text(row.display_name),
    email: text(row.email),
    teamRole: text(row.team_role, "member"),
  }));
}

function mapDrones(value: unknown): DroneAssignment[] {
  return records(value).map((row) => ({
    droneId: text(row.drone_id),
    assetCode: text(row.asset_code),
    name: text(row.name),
    manufacturer: optionalText(row.manufacturer),
    model: optionalText(row.model),
    status: text(row.status),
  }));
}

function mapSensors(value: unknown): SensorAssignment[] {
  return records(value).map((row) => ({
    sensorId: text(row.sensor_id),
    assetCode: text(row.asset_code),
    name: text(row.name),
    sensorType: text(row.sensor_type),
    status: text(row.status),
  }));
}

function mapBatteries(value: unknown): BatteryAssignment[] {
  return records(value).map((row) => ({
    batteryId: text(row.battery_id),
    assetCode: text(row.asset_code),
    healthPercent: row.health_percent == null ? undefined : numberValue(row.health_percent),
    cycleCount: numberValue(row.cycle_count),
    status: text(row.status),
  }));
}

function mapEnvironmentLogs(value: unknown): EnvironmentLog[] {
  return records(value).map((row) => ({
    recordedAt: text(row.recorded_at),
    weatherCondition: text(row.weather_condition),
    windSpeedMps: row.wind_speed_mps == null ? undefined : numberValue(row.wind_speed_mps),
    temperatureC: row.temperature_c == null ? undefined : numberValue(row.temperature_c),
    humidityPercent: row.humidity_percent == null ? undefined : numberValue(row.humidity_percent),
    visibilityStatus: optionalText(row.visibility_status),
    notes: optionalText(row.notes),
  }));
}

function environmentLabel(logs: EnvironmentLog[]): string {
  const latest = logs[0];
  if (!latest) return "No field environment log";
  return [
    latest.weatherCondition,
    latest.windSpeedMps == null ? "" : `${latest.windSpeedMps} m/s wind`,
    latest.temperatureC == null ? "" : `${latest.temperatureC}°C`,
    latest.humidityPercent == null ? "" : `${latest.humidityPercent}% humidity`,
    latest.visibilityStatus ?? "",
  ].filter(Boolean).join(" · ");
}

function mapFlights(value: unknown, missionId: string): FlightSession[] {
  return records(value).map((row) => {
    const environmentLogs = mapEnvironmentLogs(row.environment_logs);
    const takeoff = row.takeoff_latitude == null || row.takeoff_longitude == null
      ? ""
      : `${numberValue(row.takeoff_latitude).toFixed(5)}, ${numberValue(row.takeoff_longitude).toFixed(5)}`;
    const landing = row.landing_latitude == null || row.landing_longitude == null
      ? ""
      : `${numberValue(row.landing_latitude).toFixed(5)}, ${numberValue(row.landing_longitude).toFixed(5)}`;
    return {
      id: text(row.flight_session_id),
      serverId: text(row.flight_session_id),
      missionId,
      code: text(row.sortie_code),
      droneId: optionalText(row.drone_id),
      drone: text(row.drone_name, "Unassigned drone"),
      pilotUserId: optionalText(row.pilot_user_id),
      pilot: text(row.pilot_name, "Unassigned pilot"),
      plannedAltitude: numberValue(row.planned_altitude_m),
      objective: text(row.objective),
      revision: numberValue(row.revision, 1),
      approvedRevision: row.approved_revision == null ? undefined : numberValue(row.approved_revision),
      downloadRevision: row.download_revision == null ? undefined : numberValue(row.download_revision),
      downloadedAt: optionalText(row.downloaded_at),
      plannedStart: optionalText(row.planned_start),
      takeoffLocation: takeoff,
      landingLocation: landing,
      startedAt: optionalText(row.started_at),
      endedAt: optionalText(row.ended_at),
      durationMinutes: row.duration_minutes == null ? undefined : numberValue(row.duration_minutes),
      status: text(row.status, "draft") as FlightSession["status"],
      qualityStatus: text(row.quality_status, "pending") as FlightSession["qualityStatus"],
      reviewStatus: text(row.review_status, "draft"),
      reviewNotes: optionalText(row.review_notes),
      requestedChanges: optionalText(row.requested_changes),
      rejectionReason: optionalText(row.rejection_reason),
      environmentLog: environmentLabel(environmentLogs),
      environmentLogs,
      notes: text(row.notes),
      serverUpdatedAt: text(row.updated_at),
      syncStatus: "synced",
      lastSyncedAt: new Date().toISOString(),
    };
  });
}

function mapTemplateItems(value: unknown): ChecklistTemplate["items"] {
  return records(value).map((row) => ({
    key: text(row.key),
    label: text(row.label),
    required: row.required !== false,
  })).filter((item) => item.key && item.label);
}

function mapTemplates(value: unknown): ChecklistTemplate[] {
  return records(value).map((row) => ({
    id: text(row.template_id),
    organizationId: text(row.organization_id),
    type: text(row.checklist_type, "pre_flight") as ChecklistTemplate["type"],
    code: text(row.template_code),
    name: text(row.name),
    version: numberValue(row.version, 1),
    items: mapTemplateItems(row.items),
    updatedAt: text(row.updated_at),
  }));
}

function mapResponses(value: unknown): ChecklistItemState[] {
  return records(value).map((row) => ({
    key: text(row.key),
    label: text(row.label),
    required: row.required !== false,
    value: text(row.value, "na") as ChecklistItemState["value"],
    note: optionalText(row.note),
  })).filter((item) => item.key && item.label);
}

function mapChecklists(value: unknown, missionId: string): ChecklistRecord[] {
  return records(value).map((row) => ({
    localId: text(row.client_generated_id, text(row.checklist_id)),
    serverId: optionalText(row.checklist_id),
    missionId,
    flightSessionId: text(row.flight_session_id),
    templateId: optionalText(row.template_id),
    type: text(row.checklist_type, "pre_flight") as ChecklistRecord["type"],
    checkedBy: text(row.checked_by),
    checkedAt: text(row.created_at),
    overallStatus: text(row.overall_status, "conditional") as ChecklistRecord["overallStatus"],
    remarks: text(row.remarks),
    items: mapResponses(row.responses),
    updatedAt: text(row.updated_at, text(row.created_at)),
    serverUpdatedAt: optionalText(row.updated_at),
    syncStatus: "synced",
  }));
}

function mapValidationSessions(value: unknown): ValidationSessionOption[] {
  return records(value).map((row) => ({
    id: text(row.validation_session_id),
    missionId: text(row.mission_id),
    flightSessionId: optionalText(row.flight_session_id),
    plotId: optionalText(row.plot_id),
    plotCode: optionalText(row.plot_code),
    name: text(row.session_name, "Mission field validation"),
    status: text(row.status),
    validationMethod: optionalText(row.validation_method),
    validationDate: optionalText(row.validation_date),
    assignedTo: optionalText(row.assigned_to),
    updatedAt: text(row.updated_at),
  }));
}

function mapSpecies(value: unknown): SpeciesReference[] {
  return records(value).map((row) => ({
    speciesId: text(row.species_id),
    scientificName: text(row.scientific_name),
    commonName: optionalText(row.common_name),
    localName: optionalText(row.local_name),
  }));
}

export function mapRemoteMissionPackage(value: unknown): RemoteMissionPackage {
  const root = record(value);
  const missionRow = record(root.mission);
  const siteRow = record(root.site);
  const team = mapTeam(root.team);
  const drones = mapDrones(root.drones);
  const sensors = mapSensors(root.sensors);
  const batteries = mapBatteries(root.batteries);
  const missionId = text(missionRow.mission_id);
  const latitude = numberValue(siteRow.latitude);
  const longitude = numberValue(siteRow.longitude);
  const pilot = team.find((member) => /pilot|operator/i.test(member.teamRole));
  const validator = team.find((member) => /validator|specialist/i.test(member.teamRole));
  const serverUpdatedAt = text(root.server_updated_at, text(missionRow.updated_at));
  const mission: Mission = {
    id: missionId,
    serverId: missionId,
    code: text(missionRow.mission_code),
    title: text(missionRow.title),
    siteId: text(siteRow.site_id),
    siteName: text(siteRow.name),
    siteCode: text(siteRow.site_code),
    siteLocation: locationLabel(siteRow),
    centerCoordinates: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
    objective: text(missionRow.objective),
    status: text(missionRow.status, "draft") as Mission["status"],
    priority: text(missionRow.priority, "normal"),
    plannedStart: text(missionRow.planned_start),
    plannedEnd: text(missionRow.planned_end),
    assignedDrone: drones.map((drone) => `${drone.assetCode} ${drone.name}`.trim()).join(", ") || "Unassigned",
    assignedSensors: sensors.map((sensor) => sensor.name || sensor.assetCode),
    assignedPilot: pilot?.displayName ?? "Unassigned",
    assignedValidator: validator?.displayName ?? "Unassigned",
    coverageTarget: numberValue(missionRow.coverage_target_ha),
    coverageCompleted: numberValue(missionRow.coverage_completed_ha),
    syncStatus: "synced",
    offlineAvailable: false,
    notes: text(missionRow.notes),
    accessNotes: text(siteRow.access_notes),
    team,
    drones,
    sensors,
    batteries,
    serverUpdatedAt,
    lastSyncedAt: new Date().toISOString(),
    missionRevision: numberValue(root.mission_revision),
  };

  return {
    mission,
    flights: mapFlights(root.flights, missionId),
    checklistTemplates: mapTemplates(root.checklist_templates),
    checklists: mapChecklists(root.checklists, missionId),
    validationSessions: mapValidationSessions(root.validation_sessions),
    species: mapSpecies(root.species),
    raw: root,
  };
}
