import type { AppRole, FieldUser } from "../types/domain";

export interface AuthorizationRow {
  user_id: string;
  name: string;
  email: string;
  organization: string;
  status: string;
  role_code: string | null;
  permissions: string[] | null;
}

const supportedRoles = new Set<AppRole>([
  "system_administrator",
  "researcher",
  "drone_operator",
  "environmental_specialist",
]);

export function mapAuthorization(row: AuthorizationRow): FieldUser {
  if (!row.role_code || !supportedRoles.has(row.role_code as AppRole)) {
    throw new Error("Your account does not have an active MangroScan role.");
  }
  if (row.status !== "active") {
    throw new Error("Your MangroScan account is not active.");
  }
  return {
    id: row.user_id,
    fullName: row.name,
    email: row.email,
    organization: row.organization,
    status: row.status,
    role: row.role_code as AppRole,
    permissions: row.permissions ?? [],
  };
}
