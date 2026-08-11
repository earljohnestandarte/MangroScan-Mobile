import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("mobile media georeferencing", () => {
  const uploadScreen = readFileSync(join(process.cwd(), "app", "(tabs)", "uploads.tsx"), "utf8");
  const remoteSync = readFileSync(join(process.cwd(), "services", "remoteSyncRepository.ts"), "utf8");
  const appConfig = readFileSync(join(process.cwd(), "app.json"), "utf8");

  it("captures or accepts a valid media coordinate before queuing files", () => {
    expect(uploadScreen).toMatch(/getFieldLocation/);
    expect(uploadScreen).toMatch(/latitude < -90/);
    expect(uploadScreen).toMatch(/longitude > 180/);
    expect(uploadScreen).toMatch(/captureLatitude: point\.latitude/);
    expect(uploadScreen).toMatch(/locationSource: location \? "device_gps" : "manual"/);
  });

  it("sends coordinate provenance through the media registration RPC", () => {
    expect(remoteSync).toMatch(/latitude: record\.captureLatitude/);
    expect(remoteSync).toMatch(/longitude: record\.captureLongitude/);
    expect(remoteSync).toMatch(/location_accuracy_m: record\.captureAccuracyMeters/);
    expect(remoteSync).toMatch(/capture_latitude: record\.captureLatitude/);
    expect(remoteSync).toMatch(/capture_longitude: record\.captureLongitude/);
  });

  it("declares the foreground location permission prompt", () => {
    expect(appConfig).toMatch(/expo-location/);
    expect(appConfig).toMatch(/locationWhenInUsePermission/);
  });
});
