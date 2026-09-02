/** Wire-format types returned by the Laravel API (snake_case), per docs/FRONTEND_API_MANUAL.md. */

export interface UserResourceWire {
  user_id: string;
  organization_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  position_title: string | null;
  email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationResourceWire {
  organization_id: string;
  organization_name: string;
  organization_type: string;
  contact_email: string | null;
  contact_number: string | null;
  address: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponseWire {
  user: UserResourceWire;
  access_token: string;
  expires_at: string;
  roles: string[];
  permissions: string[];
}

export interface MeResponseWire {
  user: UserResourceWire;
  organization: OrganizationResourceWire;
  roles: string[];
  permissions: string[];
}

export interface PermissionsResponseWire {
  roles: string[];
  permissions: string[];
}
