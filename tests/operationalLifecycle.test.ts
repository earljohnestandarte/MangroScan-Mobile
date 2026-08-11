import { describe, expect, it } from "vitest";
import {
  canCaptureFlightMedia,
  canCompleteFlight,
  shouldAutoStartFromChecklist,
} from "../services/domainPolicies";
import type { ChecklistRecord, FlightSession } from "../types/domain";

const flight = (status: FlightSession["status"], reviewStatus = "approved") =>
  ({ status, reviewStatus }) as FlightSession;

const preflight = (values: Array<["pass" | "fail" | "na", boolean]>) => ({
  type: "pre_flight",
  overallStatus: values.every(([value, required]) => !required || value === "pass")
    ? "passed"
    : "conditional",
  items: values.map(([value, required], index) => ({
    key: `item-${index}`,
    label: `Item ${index}`,
    value,
    required,
  })),
}) as ChecklistRecord;

describe("mobile operational lifecycle policies", () => {
  it("auto-starts only an approved downloaded flight with every required item passed", () => {
    expect(shouldAutoStartFromChecklist(flight("downloaded"), preflight([["pass", true], ["na", false]]))).toBe(true);
    expect(shouldAutoStartFromChecklist(flight("downloaded"), preflight([["na", true]]))).toBe(false);
    expect(shouldAutoStartFromChecklist(flight("draft"), preflight([["pass", true]]))).toBe(false);
    expect(shouldAutoStartFromChecklist(flight("downloaded", "pending_approval"), preflight([["pass", true]]))).toBe(false);
  });

  it("allows completion only from the approved in-progress state", () => {
    expect(canCompleteFlight(flight("in_progress"))).toBe(true);
    expect(canCompleteFlight(flight("downloaded"))).toBe(false);
    expect(canCompleteFlight(flight("completed"))).toBe(false);
    expect(canCompleteFlight(flight("in_progress", "rejected"))).toBe(false);
  });

  it("allows media capture during or after an approved field operation", () => {
    expect(canCaptureFlightMedia(flight("in_progress"))).toBe(true);
    expect(canCaptureFlightMedia(flight("completed"))).toBe(true);
    expect(canCaptureFlightMedia(flight("downloaded"))).toBe(false);
    expect(canCaptureFlightMedia(flight("completed", "rejected"))).toBe(false);
  });
});
