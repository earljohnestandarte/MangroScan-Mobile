/** Wire-format types returned by the Laravel API (snake_case), per docs/FRONTEND_API_MANUAL.md. */

export interface UserResourceWire {
  user_id: string;
  organization_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  position_title: string | null;
  email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationResourceWire {
  organization_id: string;
  organization_name: string;
  organization_type: string;
  contact_email: string | null;
  contact_number: string | null;
  address: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponseWire {
  user: UserResourceWire;
  access_token: string;
  expires_at: string;
  roles: string[];
  permissions: string[];
}

export interface MeResponseWire {
  user: UserResourceWire;
  organization: OrganizationResourceWire;
  roles: string[];
  permissions: string[];
}

export interface PermissionsResponseWire {
  roles: string[];
  permissions: string[];
}

export type GeoJsonPoint = { type: "Point"; coordinates: [number, number] };

export interface SurveySiteResourceWire {
  site_id: string;
  organization_id: string;
  site_name: string;
  site_code: string;
  description: string | null;
  province: string | null;
  city_municipality: string | null;
  barangay: string | null;
  center_point: GeoJsonPoint | null;
  area_hectares: number | null;
  environment_type: string | null;
  access_notes: string | null;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SurveyMissionResourceWire {
  mission_id: string;
  site_id: string;
  mission_code: string;
  mission_title: string;
  mission_objective: string | null;
  planned_start_at: string | null;
  planned_end_at: string | null;
  actual_start_at: string | null;
  actual_end_at: string | null;
  status: "planned" | "in_progress" | "completed" | "cancelled" | "failed";
  coverage_target_hectares: number | null;
  coverage_completed_hectares: number | null;
  created_by: string;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MissionTeamMemberResourceWire {
  mission_team_id: string;
  mission_id: string;
  user_id: string;
  team_role: "pilot" | "observer" | "validator" | "researcher";
  assigned_at: string;
}

export interface MissionDetailResponseWire {
  mission: SurveyMissionResourceWire;
  team: MissionTeamMemberResourceWire[];
  flight_summary: { total: number; planned: number; flying: number; completed: number; aborted: number; failed: number };
}

export interface FlightSessionResourceWire {
  flight_session_id: string;
  mission_id: string;
  drone_id: string;
  pilot_user_id: string;
  flight_code: string;
  flight_mode?: "manual" | "autonomous";
  takeoff_location: GeoJsonPoint | null;
  landing_location: GeoJsonPoint | null;
  planned_altitude_meters: number | null;
  actual_avg_altitude_meters: number | null;
  started_at: string | null;
  ended_at: string | null;
  flight_duration_minutes: number | null;
  status: "planned" | "flying" | "completed" | "aborted" | "failed";
  quality_status: "pending" | "acceptable" | "rejected" | "needs_recapture";
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DroneResourceWire {
  drone_id: string;
  organization_id: string;
  drone_name: string;
  model: string;
  serial_number: string;
  firmware_version: string | null;
  max_flight_minutes: number | null;
  payload_capacity_grams: number | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface DroneSensorResourceWire {
  sensor_id: string;
  drone_id: string;
  sensor_name: string;
  sensor_type: string;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  resolution: string | null;
  range_meters: number | null;
  calibration_required: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface BootstrapResponseWire {
  missions: SurveyMissionResourceWire[];
  flights: FlightSessionResourceWire[];
  checklist_templates: unknown[];
  settings: Record<string, unknown>;
  tombstones: unknown[];
}
