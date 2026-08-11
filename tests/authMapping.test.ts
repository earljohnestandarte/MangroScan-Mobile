import { describe, expect, it } from "vitest";
import { mapAuthorization, type AuthorizationRow } from "../services/authMapping";

const active: AuthorizationRow = {
  user_id: "user-1",
  name: "Field User",
  email: "field@example.org",
  organization: "Mangrove Lab",
  status: "active",
  role_code: "drone_operator",
  permissions: ["flight_checklists.manage_own"],
};

describe("authorization mapping", () => {
  it("retains canonical role and permission data", () => {
    expect(mapAuthorization(active)).toMatchObject({
      id: "user-1",
      role: "drone_operator",
      permissions: ["flight_checklists.manage_own"],
    });
  });

  it("rejects inactive or unsupported accounts", () => {
    expect(() => mapAuthorization({ ...active, status: "suspended" })).toThrow("not active");
    expect(() => mapAuthorization({ ...active, role_code: "unknown" })).toThrow("active MangroScan role");
  });
});
