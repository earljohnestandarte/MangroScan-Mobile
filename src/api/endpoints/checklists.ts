import { apiRequest } from "../client";
import type { ChecklistSubmitPayload } from "../mappers/checklist";

export interface FlightChecklistResourceWire {
  checklist_id: string;
  flight_session_id: string;
  checked_by: string;
  checklist_type: "pre_flight" | "post_flight";
  battery_ok: boolean;
  weather_ok: boolean;
  gps_ok: boolean;
  camera_ok: boolean;
  lidar_depth_ok: boolean;
  storage_ok: boolean;
  overall_status: "passed" | "failed" | "conditional";
  remarks: string | null;
  created_at: string;
}

export function submitChecklist(flightSessionId: string, payload: ChecklistSubmitPayload) {
  return apiRequest<FlightChecklistResourceWire>(`/flights/${flightSessionId}/checklists`, {
    method: "POST",
    body: payload,
  });
}
