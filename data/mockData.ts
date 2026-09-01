import type { FieldUser } from "../types/domain";

/** Placeholder shown only for the brief window before auth restore/login resolves the real user. */
export const currentUser: FieldUser = {
  id: "",
  fullName: "",
  role: "Drone Operator",
  organization: "",
  email: ""
};

export const checklistTemplate = [
  { key: "battery_ok", label: "Battery OK" },
  { key: "weather_ok", label: "Weather OK" },
  { key: "gps_ok", label: "GPS OK" },
  { key: "camera_ok", label: "Camera OK" },
  { key: "lidar_depth_ok", label: "LiDAR/depth sensor OK" },
  { key: "storage_ok", label: "Storage OK" },
  { key: "body_ok", label: "Propellers/body condition OK" },
  { key: "takeoff_safe", label: "Takeoff area safe" },
  { key: "route_verified", label: "Mission route verified" },
  { key: "rth_checked", label: "Emergency return-to-home checked" }
];
