import { describe, expect, it } from "vitest";
import { conflictMessage, orderPendingMutations } from "../services/syncPolicy";
import type { SyncQueueItem } from "../types/domain";

function item(entityType: SyncQueueItem["entityType"], status: SyncQueueItem["syncStatus"], createdAt: string): SyncQueueItem {
  return {
    id: `${entityType}-${createdAt}`,
    entityType,
    entityLocalId: "local",
    operation: entityType === "media" ? "upload" : "update",
    payload: {},
    dedupeKey: entityType,
    syncStatus: status,
    retryCount: 0,
    createdAt,
    updatedAt: createdAt,
  };
}

describe("sync policy", () => {
  it("pushes field metadata before large media and ignores completed rows", () => {
    const result = orderPendingMutations([
      item("media", "pending", "2026-01-01T00:00:00Z"),
      item("flight_session", "failed", "2026-01-01T00:00:02Z"),
      item("checklist", "pending", "2026-01-01T00:00:03Z"),
      item("validation_record", "pending", "2026-01-01T00:00:01Z"),
      item("checklist", "synced", "2026-01-01T00:00:00Z"),
    ]);
    expect(result.map((entry) => entry.entityType)).toEqual([
      "checklist", "flight_session", "validation_record", "media",
    ]);
  });

  it("recognizes server conflict envelopes", () => {
    expect(conflictMessage({ status: "conflict", message: "newer server row" })).toBe("newer server row");
    expect(conflictMessage({ status: "synced" })).toBeUndefined();
  });
});
