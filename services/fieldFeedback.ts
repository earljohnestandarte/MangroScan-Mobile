import type { SyncSummary } from "../types/domain";
import type { FeedbackTone } from "../state/FeedbackContext";

export function syncFeedback(summary: SyncSummary): {
  message: string;
  title: string;
  tone: FeedbackTone;
} {
  if (summary.failed || summary.conflicts) {
    return {
      message: `${summary.succeeded} completed, ${summary.failed} failed, ${summary.conflicts} conflicted.`,
      title: "Sync partially completed",
      tone: "warning",
    };
  }
  return {
    message: summary.processed
      ? `${summary.succeeded} queued ${summary.succeeded === 1 ? "item is" : "items are"} synchronized.`
      : "Downloaded missions and the field outbox are up to date.",
    title: "Sync completed",
    tone: "success",
  };
}

export function queuedMediaMessage(online: boolean): string {
  return online
    ? "Queued for upload during the next synchronization."
    : "Will upload when the device is online.";
}
