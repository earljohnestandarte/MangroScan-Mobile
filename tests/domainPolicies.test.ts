import { describe, expect, it } from "vitest";
import {
  checklistDraftItems,
  hasOfflineAccess,
  isDuplicateMedia,
  shouldPreserveLocalRecord,
  shouldTriggerReconnectSync,
  uploadFingerprint,
} from "../services/domainPolicies";
import type { ChecklistTemplate, FieldUser, UploadRecord } from "../types/domain";

const user: FieldUser = {
  id: "user-1",
  fullName: "Field User",
  role: "drone_operator",
  organization: "Mangrove Lab",
  email: "field@example.org",
  permissions: ["captured_data.upload_own"],
  status: "active",
};

describe("offline and synchronization policies", () => {
  it("requires both a cached authorized profile and downloaded mission for offline entry", () => {
    expect(hasOfflineAccess(user, true)).toBe(true);
    expect(hasOfflineAccess(user, false)).toBe(false);
    expect(hasOfflineAccess(null, true)).toBe(false);
  });

  it("preserves every unsynchronized local state during mission refresh", () => {
    expect(shouldPreserveLocalRecord("pending")).toBe(true);
    expect(shouldPreserveLocalRecord("failed")).toBe(true);
    expect(shouldPreserveLocalRecord("conflict")).toBe(true);
    expect(shouldPreserveLocalRecord("synced")).toBe(false);
  });

  it("triggers automatic sync only on an offline-to-online transition", () => {
    expect(shouldTriggerReconnectSync(false, true, true)).toBe(true);
    expect(shouldTriggerReconnectSync(true, true, true)).toBe(false);
    expect(shouldTriggerReconnectSync(false, true, false)).toBe(false);
  });
});

describe("offline checklist and upload policies", () => {
  it("starts a downloaded checklist as an incomplete resumable draft", () => {
    const template: ChecklistTemplate = {
      id: "template-1",
      organizationId: "org-1",
      type: "pre_flight",
      code: "pre",
      name: "Pre-flight",
      version: 1,
      items: [{ key: "battery_ok", label: "Battery OK", required: true }],
      updatedAt: "2026-01-01T00:00:00Z",
    };
    expect(checklistDraftItems(template, undefined)).toEqual([
      { key: "battery_ok", label: "Battery OK", required: true, value: "na" },
    ]);
  });

  it("detects duplicate media by scoped checksum and uses a stable resume fingerprint", () => {
    const existing = [{
      missionId: "mission-1",
      flightSessionId: "flight-1",
      fileName: "capture.jpg",
      fileSizeBytes: 100,
      checksumSha256: "abc",
    }] as UploadRecord[];
    expect(isDuplicateMedia({
      missionId: "mission-1",
      flightSessionId: "flight-1",
      fileName: "renamed.jpg",
      fileSizeBytes: 100,
      checksumSha256: "abc",
    }, existing)).toBe(true);
    expect(uploadFingerprint("org/mission/flight/user/local/file.jpg"))
      .toBe("mangroscan:org/mission/flight/user/local/file.jpg");
  });
});
