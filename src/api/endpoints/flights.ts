import { apiRequest } from "../client";
import type { FlightSessionResourceWire, GeoJsonPoint } from "../types";
import type { FlightChecklistResourceWire } from "./checklists";

export function listMissionFlights(missionId: string) {
  return apiRequest<FlightSessionResourceWire[]>(`/missions/${missionId}/flights`);
}

export function getFlight(flightId: string) {
  return apiRequest<{ flight: FlightSessionResourceWire; checklists: FlightChecklistResourceWire[] }>(`/flights/${flightId}`);
}

export function startFlight(flightId: string, startedAt: string, takeoffLocation?: GeoJsonPoint) {
  return apiRequest<FlightSessionResourceWire>(`/flights/${flightId}/start`, {
    method: "POST",
    body: { started_at: startedAt, takeoff_location: takeoffLocation },
  });
}

export function completeFlight(flightId: string, endedAt: string, options?: { landingLocation?: GeoJsonPoint; actualAvgAltitudeMeters?: number; notes?: string }) {
  return apiRequest<FlightSessionResourceWire>(`/flights/${flightId}/complete`, {
    method: "POST",
    body: {
      ended_at: endedAt,
      landing_location: options?.landingLocation,
      actual_avg_altitude_meters: options?.actualAvgAltitudeMeters,
      notes: options?.notes,
    },
  });
}

export function failFlight(flightId: string, status: "aborted" | "failed", reason: string, endedAt?: string) {
  return apiRequest<FlightSessionResourceWire>(`/flights/${flightId}/fail`, {
    method: "POST",
    body: { status, reason, ended_at: endedAt },
  });
}
