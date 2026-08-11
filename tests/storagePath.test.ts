import { describe, expect, it } from "vitest";
import { buildStoragePath, sanitizeFileName } from "../services/storagePath";

describe("storage object paths", () => {
  it("creates a stable six-part, user-scoped path", () => {
    expect(buildStoragePath({
      organization: "Mangrove Lab",
      missionId: "mission-id",
      flightSessionId: "flight-id",
      userId: "user-id",
      localId: "local-id",
      fileName: "DJI 001 (final).MP4",
    })).toBe("mangrove_lab/mission-id/flight-id/user-id/local-id/DJI_001_final_.MP4");
  });

  it("removes traversal and unsafe separators", () => {
    expect(sanitizeFileName("../../capture?.jpg")).toBe("capture_.jpg");
  });
});
