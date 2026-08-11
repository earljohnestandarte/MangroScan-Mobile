import { describe, expect, it } from "vitest";
import { dashboardMode, selectAvailableOnline } from "../services/dashboardPolicy";
import type { Mission } from "../types/domain";

function mission(id: string, plannedStart: string, offlineAvailable = false): Mission {
  return { id, plannedStart, offlineAvailable } as Mission;
}

describe("mobile dashboard policy", () => {
  it("uses the guided empty dashboard when no mission is downloaded", () => {
    expect(dashboardMode([])).toBe("empty");
  });

  it("uses the operational dashboard when downloaded missions exist", () => {
    expect(dashboardMode([mission("downloaded", "2026-08-01", true)])).toBe("operational");
  });

  it("limits available-online missions and excludes downloaded records", () => {
    const result = selectAvailableOnline([
      mission("downloaded", "2026-07-30", true),
      mission("third", "2026-08-03"),
      mission("first", "2026-08-01"),
      mission("fourth", "2026-08-04"),
      mission("second", "2026-08-02"),
    ]);

    expect(result.map((item) => item.id)).toEqual(["first", "second", "third"]);
  });
});
