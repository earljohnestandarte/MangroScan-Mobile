import type { ChecklistRecord } from "../types/domain";

export function checklistBlocksFlight(checklist: ChecklistRecord) {
  return checklist.overallStatus === "failed";
}
