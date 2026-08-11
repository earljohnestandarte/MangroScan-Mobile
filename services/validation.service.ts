import * as Location from "expo-location";

export interface FieldLocation {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  altitudeMeters?: number;
  capturedAt: string;
}

export async function getFieldLocation(): Promise<FieldLocation> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== "granted") {
    throw new Error("Location permission is required to georeference field media.");
  }
  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracyMeters: location.coords.accuracy ?? undefined,
    altitudeMeters: location.coords.altitude ?? undefined,
    capturedAt: new Date(location.timestamp).toISOString(),
  };
}

export async function getFieldLocationLabel() {
  try {
    const location = await getFieldLocation();
    return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
  } catch {
    return "Permission required";
  }
}
