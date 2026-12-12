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
  onProcess,
  onRetry,
}: {
  upload: UploadRecord;
  onRemove: () => void;
  onProcess?: () => void;
  onRetry?: () => void;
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
              {upload.dataType.replaceAll("_", " ")} · {upload.fileSize}
            </Text>
          </View>
        </View>
        <StatusBadge status={upload.syncStatus} />
        {upload.processingStatus && upload.processingStatus !== "idle" && <StatusBadge status={`ai_${upload.processingStatus}`} />}
      </View>

      {/* Video SRT Telemetry coordinates banner for mapping */}
      {upload.dataType === "video" && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            backgroundColor: upload.srtFileName ? colors.primarySoft : colors.amberSoft,
            borderRadius: radius.sm,
            borderWidth: 1,
            borderColor: getMatchingBorder(upload.srtFileName ? colors.primarySoft : colors.amberSoft),
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.xs,
          }}
        >
          <Ionicons
            name={upload.srtFileName ? "navigate-circle-outline" : "warning-outline"}
            size={16}
            color={upload.srtFileName ? colors.primary : colors.amber}
          />
          <View style={{ flex: 1, gap: 1 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: upload.srtFileName ? colors.primary : colors.amber,
              }}
              numberOfLines={1}
            >
              {upload.srtFileName
                ? `Telemetry: ${upload.srtFileName}`
                : "Missing .SRT Coordinates"}
            </Text>
            <Text
              style={{
                fontSize: 11,
                color: upload.srtFileName ? colors.ink : colors.amber,
              }}
              numberOfLines={1}
            >
              {upload.telemetryCoordinates
                ? `GPS: ${upload.telemetryCoordinates.latitude.toFixed(5)}°, ${upload.telemetryCoordinates.longitude.toFixed(5)}°${
                    upload.telemetryCoordinates.altitude !== undefined
                      ? ` · Alt: ${upload.telemetryCoordinates.altitude.toFixed(1)}m`
                      : ""
                  } (${upload.telemetryCoordinates.pointsCount ?? 1} pts for mapping)`
                : upload.srtFileName
                ? "Coordinates attached for mapping"
                : "Required for flight path and tree localization"}
            </Text>
          </View>
        </View>
      )}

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
          accessibilityRole="progressbar"
          accessibilityLabel={`Upload progress for ${upload.fileName}`}
          accessibilityValue={{ min: 0, max: 100, now: upload.progress }}
          aria-valuenow={upload.progress}
          aria-valuemin={0}
          aria-valuemax={100}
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
      {upload.processingError ? <Text style={{ color: colors.red, fontSize: 12 }}>{upload.processingError}</Text> : null}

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
        {isFailed && onRetry && (
          <Pressable
            onPress={onRetry}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xxs,
              paddingVertical: spacing.xxs,
            }}
          >
            <Ionicons name="refresh-outline" size={14} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: "600", fontSize: 13 }}>Retry</Text>
          </Pressable>
        )}
        {onProcess && <Pressable onPress={onProcess} style={{ flexDirection: "row", alignItems: "center", gap: spacing.xxs, paddingVertical: spacing.xxs }}>
          <Ionicons name="sparkles-outline" size={14} color={colors.primary} />
          <Text style={{ color: colors.primary, fontWeight: "600", fontSize: 13 }}>Analyze</Text>
        </Pressable>}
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
