import * as Location from "expo-location";

export async function getFieldLocationLabel() {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== "granted") {
    return "Permission required";
  }
  const location = await Location.getCurrentPositionAsync({});
  return `${location.coords.latitude.toFixed(5)}, ${location.coords.longitude.toFixed(5)}`;
}
