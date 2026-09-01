import { apiRequest } from "../client";
import type { DroneResourceWire } from "../types";

export function listDrones() {
  return apiRequest<DroneResourceWire[]>("/drones");
}
