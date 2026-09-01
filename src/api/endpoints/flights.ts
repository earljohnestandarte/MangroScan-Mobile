import { apiRequest } from "../client";
import type { FlightSessionResourceWire } from "../types";

export function listMissionFlights(missionId: string) {
  return apiRequest<FlightSessionResourceWire[]>(`/missions/${missionId}/flights`);
}
