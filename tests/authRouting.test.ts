import { describe, expect, it } from "vitest";
import { resolveAuthRouteState } from "../services/authRouting";

describe("resolveAuthRouteState", () => {
  it("waits while authentication is restoring", () => {
    expect(resolveAuthRouteState(true, false, false)).toBe("loading");
  });

  it("permits an online session or downloaded offline access", () => {
    expect(resolveAuthRouteState(false, true, false)).toBe("authenticated");
    expect(resolveAuthRouteState(false, false, true)).toBe("authenticated");
  });

  it("requires sign-in without either credential path", () => {
    expect(resolveAuthRouteState(false, false, false)).toBe("sign_in");
  });
});
