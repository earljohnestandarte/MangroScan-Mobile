import * as checklistsApi from "../src/api/endpoints/checklists";
import { getFlight } from "../src/api/endpoints/flights";
import { buildChecklistPayload } from "../src/api/mappers/checklist";
import type { ChecklistRecord } from "../types/domain";
import { checklistTemplate } from "../data/mockData";

export function checklistBlocksFlight(checklist: ChecklistRecord) {
  return checklist.overallStatus === "failed";
}

export async function submitChecklist(record: ChecklistRecord) {
  return checklistsApi.submitChecklist(record.flightSessionId, buildChecklistPayload(record));
}

export async function listFlightChecklists(flightId: string): Promise<ChecklistRecord[]> {
  const detail = await getFlight(flightId);
  return [...detail.checklists].reverse().map((row) => ({
    id: row.checklist_id,
    missionId: detail.flight.mission_id,
    flightSessionId: row.flight_session_id,
    type: row.checklist_type === "pre_flight" ? "pre-flight" : "post-flight",
    checkedBy: row.checked_by,
    checkedAt: row.created_at,
    overallStatus: row.overall_status,
    remarks: row.remarks ?? "",
    items: checklistTemplate.flatMap((item) => {
      const result = row[item.key as keyof typeof row];
      return typeof result === "boolean" ? [{ ...item, value: result ? "pass" : "fail" }] : [];
    }),
    syncStatus: "synced",
  }));
}
