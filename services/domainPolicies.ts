import type {
  ChecklistItemState,
  ChecklistRecord,
  ChecklistTemplate,
  FieldUser,
  FlightSession,
  SyncStatus,
  UploadRecord,
} from "../types/domain";

export function hasOfflineAccess(
  profile: FieldUser | null,
  hasDownloadedMission: boolean
): profile is FieldUser {
  return Boolean(profile && hasDownloadedMission);
}

export function shouldPreserveLocalRecord(status: SyncStatus): boolean {
  return status !== "synced";
}

export function checklistDraftItems(
  template: ChecklistTemplate | undefined,
  existing: ChecklistRecord | undefined
): ChecklistItemState[] {
  return existing?.items.length
    ? existing.items
    : (template?.items ?? []).map((item) => ({ ...item, value: "na" as const }));
}

export function isDuplicateMedia(
  candidate: Pick<UploadRecord, "missionId" | "flightSessionId" | "fileName" | "fileSizeBytes" | "checksumSha256">,
  existing: UploadRecord[]
): boolean {
  return existing.some((upload) =>
    upload.missionId === candidate.missionId
    && upload.flightSessionId === candidate.flightSessionId
    && upload.fileSizeBytes === candidate.fileSizeBytes
    && (
      candidate.checksumSha256
        ? upload.checksumSha256 === candidate.checksumSha256
        : upload.fileName === candidate.fileName
    )
  );
}

export function uploadFingerprint(storagePath: string): string {
  return `mangroscan:${storagePath}`;
}

export function shouldTriggerReconnectSync(
  wasOnline: boolean,
  online: boolean,
  autoSync: boolean
): boolean {
  return !wasOnline && online && autoSync;
}

export function shouldAutoStartFromChecklist(
  flight: Pick<FlightSession, "status" | "reviewStatus">,
  checklist: Pick<ChecklistRecord, "type" | "overallStatus" | "items">
): boolean {
  return flight.status === "downloaded"
    && flight.reviewStatus === "approved"
    && checklist.type === "pre_flight"
    && checklist.overallStatus === "passed"
    && checklist.items.every((item) => !item.required || item.value === "pass");
}

export function canCompleteFlight(
  flight: Pick<FlightSession, "status" | "reviewStatus">
): boolean {
  return flight.status === "in_progress" && flight.reviewStatus === "approved";
}

export function canCaptureFlightMedia(
  flight: Pick<FlightSession, "status" | "reviewStatus"> | undefined
): boolean {
  return Boolean(
    flight
    && flight.reviewStatus === "approved"
    && (flight.status === "in_progress" || flight.status === "completed")
  );
}
