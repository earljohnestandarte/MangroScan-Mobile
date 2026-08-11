import type { SyncQueueItem } from "../types/domain";

const entityOrder: Record<SyncQueueItem["entityType"], number> = {
  checklist: 0,
  flight_session: 1,
  validation_record: 2,
  media: 3,
};

export function orderPendingMutations(items: SyncQueueItem[]): SyncQueueItem[] {
  return items
    .filter((item) => item.syncStatus === "pending" || item.syncStatus === "failed")
    .sort((left, right) => {
      const entityDifference = entityOrder[left.entityType] - entityOrder[right.entityType];
      return entityDifference || left.createdAt.localeCompare(right.createdAt);
    });
}

export function conflictMessage(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const result = value as { status?: unknown; message?: unknown };
  if (result.status !== "conflict") return undefined;
  return typeof result.message === "string" && result.message
    ? result.message
    : "Server data changed.";
}
