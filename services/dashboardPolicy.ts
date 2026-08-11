import type { Mission } from "../types/domain";

export type DashboardMode = "empty" | "operational";

export function dashboardMode(missions: readonly Mission[]): DashboardMode {
  return missions.length ? "operational" : "empty";
}

export function selectAvailableOnline(
  missions: readonly Mission[],
  limit = 3,
): Mission[] {
  return missions
    .filter((mission) => !mission.offlineAvailable)
    .sort((left, right) => {
      const leftDate = Date.parse(left.plannedStart);
      const rightDate = Date.parse(right.plannedStart);
      if (!Number.isFinite(leftDate)) return 1;
      if (!Number.isFinite(rightDate)) return -1;
      return leftDate - rightDate;
    })
    .slice(0, limit);
}
