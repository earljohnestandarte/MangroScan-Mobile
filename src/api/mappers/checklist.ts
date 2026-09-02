import type { ChecklistRecord } from "../../../types/domain";

export interface ChecklistSubmitPayload {
  checklist_type: "pre_flight" | "post_flight";
  battery_ok: boolean;
  weather_ok: boolean;
  gps_ok: boolean;
  camera_ok: boolean;
  lidar_depth_ok: boolean;
  storage_ok: boolean;
  overall_status: "passed" | "failed" | "conditional";
  remarks?: string;
}

function itemPassed(record: ChecklistRecord, key: string): boolean {
  return record.items.find((item) => item.key === key)?.value === "pass";
}

export function buildChecklistPayload(record: ChecklistRecord): ChecklistSubmitPayload {
  return {
    checklist_type: record.type === "pre-flight" ? "pre_flight" : "post_flight",
    battery_ok: itemPassed(record, "battery_ok"),
    weather_ok: itemPassed(record, "weather_ok"),
    gps_ok: itemPassed(record, "gps_ok"),
    camera_ok: itemPassed(record, "camera_ok"),
    lidar_depth_ok: itemPassed(record, "lidar_depth_ok"),
    storage_ok: itemPassed(record, "storage_ok"),
    overall_status: record.overallStatus === "pending" ? "conditional" : record.overallStatus,
    remarks: record.remarks || undefined,
  };
}
