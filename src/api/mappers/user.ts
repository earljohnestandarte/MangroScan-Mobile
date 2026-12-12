import type { OrganizationResourceWire, UserResourceWire } from "../types";
import type { FieldUser, UserRole } from "../../../types/domain";

const KNOWN_ROLES: UserRole[] = ["System Administrator", "Researcher", "Environmental Specialist", "Drone Operator"];

export function mapUser(user: UserResourceWire, roles: string[], organization?: OrganizationResourceWire | string, permissions?: string[]): FieldUser {
  const fullName = [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(" ");
  const role = roles.find((candidate): candidate is UserRole => KNOWN_ROLES.includes(candidate as UserRole)) ?? "Drone Operator";
  return {
    id: user.user_id,
    fullName,
    role,
    organization: typeof organization === "string" ? organization : organization?.organization_name ?? "",
    email: user.email,
    permissions,
  };
}
