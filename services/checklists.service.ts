import * as checklistsApi from "../src/api/endpoints/checklists";
import { buildChecklistPayload } from "../src/api/mappers/checklist";
import type { ChecklistRecord } from "../types/domain";

export function checklistBlocksFlight(checklist: ChecklistRecord) {
  return checklist.overallStatus === "failed";
}

export async function submitChecklist(record: ChecklistRecord): Promise<void> {
  await checklistsApi.submitChecklist(record.flightSessionId, buildChecklistPayload(record));
}
