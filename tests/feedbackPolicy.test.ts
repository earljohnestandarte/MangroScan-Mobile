import { describe, expect, it } from "vitest";
import { feedbackKey, shouldSuppressFeedback } from "../services/feedbackPolicy";
import { queuedMediaMessage, syncFeedback } from "../services/fieldFeedback";

describe("field feedback policy", () => {
  it("deduplicates repeated connectivity and mutation notifications", () => {
    const key = feedbackKey({
      dedupeKey: "connectivity-restored",
      title: "Connection restored",
      tone: "success",
    });
    const seen = new Map([[key, 1_000]]);

    expect(shouldSuppressFeedback(seen, key, 2_500)).toBe(true);
    expect(shouldSuppressFeedback(seen, key, 4_500)).toBe(false);
  });

  it("describes a complete sync only after every processed item succeeds", () => {
    expect(syncFeedback({
      completedAt: "2026-07-29T00:00:00Z",
      conflicts: 0,
      failed: 0,
      processed: 2,
      startedAt: "2026-07-28T23:59:00Z",
      succeeded: 2,
    })).toEqual({
      message: "2 queued items are synchronized.",
      title: "Sync completed",
      tone: "success",
    });
  });

  it("uses partial-sync feedback when any item fails or conflicts", () => {
    expect(syncFeedback({
      completedAt: "2026-07-29T00:00:00Z",
      conflicts: 1,
      failed: 1,
      processed: 4,
      startedAt: "2026-07-28T23:59:00Z",
      succeeded: 2,
    })).toMatchObject({
      title: "Sync partially completed",
      tone: "warning",
    });
  });

  it("never claims an offline media item was uploaded", () => {
    expect(queuedMediaMessage(false)).toBe("Will upload when the device is online.");
    expect(queuedMediaMessage(false)).not.toMatch(/uploaded successfully/i);
  });
});
