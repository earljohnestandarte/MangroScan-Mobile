import { apiRequest } from "../client";
import type { MissionDetailResponseWire, SurveyMissionResourceWire } from "../types";

export function listMissions() {
  return apiRequest<SurveyMissionResourceWire[]>("/missions");
}

export function getMission(missionId: string) {
  return apiRequest<MissionDetailResponseWire>(`/missions/${missionId}`);
}
