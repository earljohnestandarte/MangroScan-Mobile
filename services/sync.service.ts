import type { SyncQueueItem, SyncStatus } from "../types/domain";

export interface SyncResult {
  item: SyncQueueItem;
  nextStatus: SyncStatus;
  errorMessage?: string;
}

export async function mockSyncItem(item: SyncQueueItem): Promise<SyncResult> {
  await new Promise((resolve) => setTimeout(resolve, 240));

  if (item.syncStatus === "conflict") {
    return { item, nextStatus: "conflict", errorMessage: "Server version differs from local field draft." };
  }

  if (item.entityType === "upload" && item.retryCount < 1) {
    return { item, nextStatus: "failed", errorMessage: "Connection dropped while uploading large dataset." };
  }

  return { item, nextStatus: "synced" };
}

export async function syncOutbox(queue: SyncQueueItem[], online: boolean): Promise<SyncQueueItem[]> {
  if (!online) {
    return queue.map((item) =>
      item.syncStatus === "syncing"
        ? { ...item, syncStatus: "pending_sync", errorMessage: "Device is offline." }
        : item
    );
  }

  const results: SyncQueueItem[] = [];
  for (const item of queue) {
    if (item.syncStatus === "synced") {
      results.push(item);
      continue;
    }
    const now = new Date().toISOString();
    const result = await mockSyncItem({ ...item, syncStatus: "syncing", updatedAt: now });
    results.push({
      ...item,
      syncStatus: result.nextStatus,
      retryCount: result.nextStatus === "synced" ? item.retryCount : item.retryCount + 1,
      errorMessage: result.errorMessage,
      updatedAt: now,
      lastSyncedAt: result.nextStatus === "synced" ? now : item.lastSyncedAt
    });
  }
  return results;
}
