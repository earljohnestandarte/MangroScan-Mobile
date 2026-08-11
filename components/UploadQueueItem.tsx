import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { UploadRecord } from "../types/domain";
import { colors, radius, sharedStyles, spacing, getMatchingBorder } from "../theme/theme";
import { StatusBadge } from "./StatusBadge";

const dataTypeIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  rgb_image: "image-outline",
  video: "videocam-outline",
  lidar_point_cloud: "scan-outline",
  depth_map: "layers-outline",
  gps_log: "location-outline",
  imu_log: "speedometer-outline",
  photogrammetry_product: "cube-outline",
  field_photo: "camera-outline",
  supporting_document: "document-outline",
};

export function UploadQueueItem({
  upload,
  onRemove,
}: {
  upload: UploadRecord;
  onRemove: () => void;
}) {
  const icon = dataTypeIcons[upload.dataType] ?? "document-outline";
  const isFailed = upload.syncStatus === "failed";

  return (
    <View style={[sharedStyles.card, { gap: spacing.sm }]}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <View style={{ flexDirection: "row", flex: 1, gap: spacing.sm }}>
          {/* File type icon */}
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.sm,
              backgroundColor: isFailed ? colors.redSoft : colors.surfaceAlt,
              borderWidth: isFailed ? 1 : 0,
              borderColor: isFailed ? getMatchingBorder(colors.redSoft) : undefined,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={icon}
              size={20}
              color={isFailed ? colors.red : colors.primary}
            />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                color: colors.ink,
                fontSize: 15,
                fontWeight: "600",
              }}
              numberOfLines={1}
            >
              {upload.fileName}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>
              {upload.dataType.replaceAll("_", " ")} · {(upload.fileSizeBytes / 1024 / 1024).toFixed(1)} MB
            </Text>
            {Number.isFinite(upload.captureLatitude) && Number.isFinite(upload.captureLongitude) ? (
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                GPS {upload.captureLatitude!.toFixed(6)}, {upload.captureLongitude!.toFixed(6)}
                {Number.isFinite(upload.captureAccuracyMeters)
                  ? ` · ±${upload.captureAccuracyMeters!.toFixed(0)} m`
                  : ""}
              </Text>
            ) : null}
          </View>
        </View>
        <StatusBadge status={upload.syncStatus} />
      </View>

      {/* Progress bar */}
      <View style={{ gap: spacing.xxs }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: colors.subtle, fontSize: 11 }}>
            {upload.mimeType}
          </Text>
          <Text
            style={{
              color: isFailed ? colors.red : colors.primary,
              fontSize: 11,
              fontWeight: "600",
            }}
          >
            {upload.progress}%
          </Text>
        </View>
        <View
          style={{
            height: 6,
            backgroundColor: colors.lineLight,
            borderRadius: radius.pill,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${upload.progress}%`,
              height: 6,
              backgroundColor: isFailed ? colors.red : colors.primary,
              borderRadius: radius.pill,
            }}
          />
        </View>
      </View>

      {/* Error message */}
      {upload.errorMessage ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            backgroundColor: colors.redSoft,
            borderWidth: 1,
            borderColor: getMatchingBorder(colors.redSoft),
            borderRadius: radius.sm,
            padding: spacing.xs,
          }}
        >
          <Ionicons name="alert-circle" size={14} color={colors.red} />
          <Text
            style={{ color: colors.red, fontWeight: "500", fontSize: 13, flex: 1 }}
          >
            {upload.errorMessage}
          </Text>
        </View>
      ) : null}
      {upload.readinessBlockMessage ? (
        <View style={{ backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: spacing.xs }}>
          <Text style={{ color: colors.ink, fontWeight: "600", fontSize: 12 }}>
            {upload.readinessBlockCode ?? "processing_blocked"}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{upload.readinessBlockMessage}</Text>
        </View>
      ) : null}

      {/* Actions */}
      <View
        style={{
          flexDirection: "row",
          gap: spacing.sm,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <StatusBadge status={upload.qualityStatus} />
        <StatusBadge status={upload.mediaState} />
        <Pressable
          onPress={onRemove}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xxs,
            paddingVertical: spacing.xxs,
          }}
        >
          <Ionicons name="trash-outline" size={14} color={colors.red} />
          <Text style={{ color: colors.red, fontWeight: "600", fontSize: 13 }}>
            Remove
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
