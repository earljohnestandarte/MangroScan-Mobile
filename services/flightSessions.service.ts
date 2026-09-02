import * as dronesApi from "../src/api/endpoints/drones";
import * as flightsApi from "../src/api/endpoints/flights";
import { mapFlightSession } from "../src/api/mappers/mission";
import type { FieldUser, FlightSession } from "../types/domain";

export async function getMissionFlightSessions(missionId: string, user: FieldUser): Promise<FlightSession[]> {
  const [flights, drones] = await Promise.all([flightsApi.listMissionFlights(missionId), dronesApi.listDrones()]);
  const droneMap = new Map(drones.map((drone) => [drone.drone_id, drone]));
  return flights.map((flight) => mapFlightSession(flight, droneMap.get(flight.drone_id), user.fullName));
}

export async function startFlight(flightId: string, startedAtIso: string): Promise<void> {
  await flightsApi.startFlight(flightId, startedAtIso);
}

export async function completeFlight(flightId: string, endedAtIso: string): Promise<void> {
  await flightsApi.completeFlight(flightId, endedAtIso);
}

export async function failFlight(flightId: string, status: "aborted" | "failed", reason: string, endedAtIso: string): Promise<void> {
  await flightsApi.failFlight(flightId, status, reason, endedAtIso);
}
