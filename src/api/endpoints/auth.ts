import { apiRequest } from "../client";
import type { LoginResponseWire, MeResponseWire, PermissionsResponseWire } from "../types";

export function login(email: string, password: string, deviceName?: string): Promise<LoginResponseWire> {
  return apiRequest<LoginResponseWire>("/auth/login", {
    method: "POST",
    auth: false,
    body: { email, password, device_name: deviceName },
  });
}

export function logout(): Promise<void> {
  return apiRequest<void>("/auth/logout", { method: "POST" });
}

export function me(): Promise<MeResponseWire> {
  return apiRequest<MeResponseWire>("/auth/me");
}

export function permissions(): Promise<PermissionsResponseWire> {
  return apiRequest<PermissionsResponseWire>("/auth/permissions");
}
