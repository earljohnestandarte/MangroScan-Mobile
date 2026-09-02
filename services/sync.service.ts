import { ApiError } from "../src/api/ApiError";
import { friendlyErrorMessage } from "../src/api/errorMessages";
import type { ChecklistRecord, SyncQueueItem, SyncStatus, UploadRecord } from "../types/domain";
import * as checklistsService from "./checklists.service";
import * as flightSessionsService from "./flightSessions.service";
import * as uploadsService from "./uploads.service";

export interface SyncResult {
  item: SyncQueueItem;
  nextStatus: SyncStatus;
  errorMessage?: string;
}

interface FlightOutboxPayload {
  id: string;
  action: "start" | "complete" | "fail";
  startedAt?: string;
  endedAt?: string;
  status?: "aborted" | "failed";
  reason?: string;
}

async function replayFlightAction(payload: FlightOutboxPayload): Promise<void> {
  if (payload.action === "start" && payload.startedAt) {
    await flightSessionsService.startFlight(payload.id, payload.startedAt);
    return;
  }
  if (payload.action === "complete" && payload.endedAt) {
    await flightSessionsService.completeFlight(payload.id, payload.endedAt);
    return;
  }
  if (payload.action === "fail" && payload.status && payload.reason && payload.endedAt) {
    await flightSessionsService.failFlight(payload.id, payload.status, payload.reason, payload.endedAt);
    return;
  }
  throw new Error("Malformed flight outbox entry.");
}

async function replayItem(item: SyncQueueItem): Promise<SyncResult> {
  try {
    switch (item.entityType) {
      case "checklist":
        await checklistsService.submitChecklist(item.entityPayload as ChecklistRecord);
        break;
      case "flight_session":
        await replayFlightAction(item.entityPayload as FlightOutboxPayload);
        break;
      case "upload":
        await uploadsService.uploadRecord(item.entityPayload as UploadRecord);
        break;
      default:
        throw new Error(`Unsupported outbox entity type: ${item.entityType}`);
    }
    return { item, nextStatus: "synced" };
  } catch (error) {
    const nextStatus: SyncStatus = error instanceof ApiError && error.status === 409 ? "conflict" : "failed";
    return { item, nextStatus, errorMessage: friendlyErrorMessage(error) };
  }
}

export async function syncOutbox(queue: SyncQueueItem[], online: boolean): Promise<SyncQueueItem[]> {
  if (!online) {
    return queue.map((item) =>
      item.syncStatus === "syncing" ? { ...item, syncStatus: "pending_sync", errorMessage: "Device is offline." } : item
    );
  }

  const results: SyncQueueItem[] = [];
  for (const item of queue) {
    if (item.syncStatus === "synced" || item.syncStatus === "local_only") {
      results.push(item);
      continue;
    }
    const updatedAt = new Date().toISOString();
    const result = await replayItem(item);
    results.push({
      ...item,
      syncStatus: result.nextStatus,
      retryCount: result.nextStatus === "synced" ? item.retryCount : item.retryCount + 1,
      errorMessage: result.errorMessage,
      updatedAt,
      lastSyncedAt: result.nextStatus === "synced" ? updatedAt : item.lastSyncedAt,
    });
  }
  return results;
}
