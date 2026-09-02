import { apiRequest } from "../client";
import type { SurveySiteResourceWire } from "../types";

export function listSites() {
  return apiRequest<SurveySiteResourceWire[]>("/sites");
}
