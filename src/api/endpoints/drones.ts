import { apiRequest } from "../client";
import type { DroneResourceWire, DroneSensorResourceWire } from "../types";

export function listDrones() {
  return apiRequest<DroneResourceWire[]>("/drones");
}

export function getDrone(droneId: string) {
  return apiRequest<{ drone: DroneResourceWire; sensors: DroneSensorResourceWire[] }>(`/drones/${droneId}`);
}
