import type { FieldUser, SyncQueueItem, SyncSummary } from "../types/domain";
import { missionRepository } from "./missionRepository";
import { offlineDatabase } from "./offlineDatabase";
import { remoteSyncRepository } from "./remoteSyncRepository";
import { orderPendingMutations } from "./syncPolicy";

let activeSync: Promise<SyncSummary> | null = null;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Synchronization failed.";
}

async function execute(user: FieldUser): Promise<SyncSummary> {
  const startedAt = new Date().toISOString();
  const summary: SyncSummary = {
    startedAt,
    completedAt: startedAt,
    processed: 0,
    succeeded: 0,
    failed: 0,
    conflicts: 0,
  };
  const queue = orderPendingMutations(await offlineDatabase.listQueue(user.id));

  for (const item of queue) {
    summary.processed += 1;
    await offlineDatabase.updateQueueItem(user.id, item.id, { status: "syncing" });
    try {
      const result = await remoteSyncRepository.syncItem(user.id, user.organization, item);
      if (result.conflict) {
        summary.conflicts += 1;
        await offlineDatabase.updateQueueItem(user.id, item.id, {
          status: "conflict",
          lastError: result.conflict,
        });
        await offlineDatabase.markEntityFailed(
          user.id,
          item.entityType,
          item.entityLocalId,
          "conflict",
          result.conflict
        );
        continue;
      }
      const timestamp = new Date().toISOString();
      summary.succeeded += 1;
      await offlineDatabase.markEntitySynced(
        user.id,
        item.entityType,
        item.entityLocalId,
        result.serverId,
        result.serverUpdatedAt,
        {
          mediaState: result.mediaState,
          readinessBlockCode: result.readinessBlockCode,
          readinessBlockMessage: result.readinessBlockMessage,
        }
      );
      await offlineDatabase.updateQueueItem(user.id, item.id, {
        status: "synced",
        lastSyncedAt: timestamp,
      });
    } catch (error) {
      const message = errorMessage(error);
      summary.failed += 1;
      await offlineDatabase.updateQueueItem(user.id, item.id, {
        status: "failed",
        lastError: message,
        incrementRetry: true,
      });
      await offlineDatabase.markEntityFailed(
        user.id,
        item.entityType,
        item.entityLocalId,
        "failed",
        message
      );
    }
  }

  try {
    const downloadedIds = new Set(
      (await offlineDatabase.listDownloadedPackages(user.id)).map((item) => item.mission.id)
    );
    const remotePackages = await missionRepository.listAssignedPackages();
    for (const remote of remotePackages) {
      if (downloadedIds.has(remote.mission.id)) {
        await offlineDatabase.downloadMissionPackage(user.id, remote);
      }
    }
  } catch (error) {
    if (summary.failed === 0) summary.failed = 1;
    await offlineDatabase.saveSyncMetadata(user.id, { lastSyncError: errorMessage(error) });
  }

  summary.completedAt = new Date().toISOString();
  await offlineDatabase.saveSyncMetadata(user.id, {
    lastSyncAt: summary.completedAt,
    lastSyncError: summary.failed ? `${summary.failed} item(s) need attention.` : undefined,
  });
  return summary;
}

export function synchronize(user: FieldUser): Promise<SyncSummary> {
  if (activeSync) return activeSync;
  activeSync = execute(user).finally(() => {
    activeSync = null;
  });
  return activeSync;
}
