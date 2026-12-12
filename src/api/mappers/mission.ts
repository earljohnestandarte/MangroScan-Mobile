import type { DroneResourceWire, FlightSessionResourceWire, MissionTeamMemberResourceWire, SurveyMissionResourceWire, SurveySiteResourceWire } from "../types";
import type { FlightSession, Mission } from "../../../types/domain";

function formatDateTime(iso: string | null): string {
  if (!iso) return "";
  return iso.replace("T", " ").slice(0, 16);
}

function formatCoordinates(point: SurveySiteResourceWire["center_point"]): string {
  if (!point) return "";
  const [lon, lat] = point.coordinates;
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}

interface MapMissionOptions {
  site?: SurveySiteResourceWire;
  team: MissionTeamMemberResourceWire[];
  missionFlights: FlightSessionResourceWire[];
  drones: Map<string, DroneResourceWire>;
  currentUserId: string;
  currentUserName: string;
}

export function mapMission(wire: SurveyMissionResourceWire, options: MapMissionOptions): Mission {
  const { site, team, missionFlights, drones, currentUserId, currentUserName } = options;

  const droneNames = Array.from(new Set(missionFlights.map((flight) => drones.get(flight.drone_id)?.drone_name).filter((name): name is string => Boolean(name))));

  const isPilotOnThisMission = missionFlights.some((flight) => flight.pilot_user_id === currentUserId) || team.some((member) => member.team_role === "pilot" && member.user_id === currentUserId);
  const hasValidator = team.some((member) => member.team_role === "validator");

  return {
    id: wire.mission_id,
    serverId: wire.mission_id,
    code: wire.mission_code,
    title: wire.mission_title,
    siteName: site?.site_name ?? "",
    siteCode: site?.site_code ?? "",
    siteLocation: [site?.city_municipality, site?.province].filter(Boolean).join(", "),
    centerCoordinates: site ? formatCoordinates(site.center_point) : "",
    objective: wire.mission_objective ?? "",
    status: wire.status,
    plannedStart: formatDateTime(wire.planned_start_at),
    plannedEnd: formatDateTime(wire.planned_end_at),
    assignedDrone: droneNames.join(", "),
    assignedSensors: [],
    assignedPilot: isPilotOnThisMission ? currentUserName : "",
    assignedValidator: hasValidator ? "Assigned" : "Unassigned",
    coverageTarget: wire.coverage_target_hectares ?? 0,
    coverageCompleted: wire.coverage_completed_hectares ?? 0,
    syncStatus: "synced",
    offlineAvailable: true,
    notes: "",
  };
}

export function mapFlightSession(wire: FlightSessionResourceWire, drone?: DroneResourceWire, pilotName?: string): FlightSession {
  return {
    id: wire.flight_session_id,
    missionId: wire.mission_id,
    code: wire.flight_code,
    drone: drone?.drone_name ?? "",
    droneId: wire.drone_id,
    pilot: pilotName ?? "",
    flightMode: wire.flight_mode,
    plannedAltitude: wire.planned_altitude_meters ?? 0,
    takeoffLocation: wire.takeoff_location ? `${wire.takeoff_location.coordinates[1].toFixed(4)}, ${wire.takeoff_location.coordinates[0].toFixed(4)}` : "",
    landingLocation: wire.landing_location ? `${wire.landing_location.coordinates[1].toFixed(4)}, ${wire.landing_location.coordinates[0].toFixed(4)}` : "",
    startedAt: wire.started_at ? formatDateTime(wire.started_at) : undefined,
    endedAt: wire.ended_at ? formatDateTime(wire.ended_at) : undefined,
    durationMinutes: wire.flight_duration_minutes ?? undefined,
    status: wire.status,
    qualityStatus: wire.quality_status,
    notes: wire.notes ?? "",
    syncStatus: "synced",
  };
}
