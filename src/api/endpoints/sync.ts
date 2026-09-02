import { apiRequestWithMeta } from "../client";
import type { BootstrapResponseWire } from "../types";

export function registerDevice(deviceId: string, platform: "android" | "ios" | "web", appVersion: string, deviceName?: string) {
  return apiRequestWithMeta<{ device_id: string; server_time: string }>("/mobile/devices/register", {
    method: "POST",
    body: { device_id: deviceId, platform, app_version: appVersion, device_name: deviceName },
  });
}

export function bootstrap(cursor?: string) {
  return apiRequestWithMeta<BootstrapResponseWire>("/mobile/bootstrap", {
    query: { cursor },
  });
}
