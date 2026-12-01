import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";
import type { FlightLifecycleInfo } from "../src/utils/flightLifecycle";

export function FlightLifecycleIndicator({
  lifecycle,
  compact = false,
}: {
  lifecycle: FlightLifecycleInfo;
  compact?: boolean;
}) {
  if (compact) {
    const badgeColor =
      lifecycle.stage === 5
        ? colors.green
        : lifecycle.stage === 3 || lifecycle.stage === 2
        ? colors.primary
        : colors.amber;
    const badgeBg =
      lifecycle.stage === 5
        ? colors.greenSoft
        : lifecycle.stage === 3 || lifecycle.stage === 2
        ? colors.primarySoft
        : colors.amberSoft;

    return (
      <View style={[styles.compactBadge, { backgroundColor: badgeBg }]}>
        <Ionicons
          name={
            lifecycle.stage === 5
              ? "checkmark-circle"
              : lifecycle.stage === 3
              ? "airplane"
              : lifecycle.stage === 2
              ? "play-circle"
              : "list-circle"
          }
          size={13}
          color={badgeColor}
        />
        <Text style={[styles.compactText, { color: badgeColor }]}>
          {lifecycle.statusBadgeLabel}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Step Pills Row */}
      <View style={styles.stepsRow}>
        {lifecycle.steps.map((step, idx) => {
          const isDone = step.isCompleted;
          const isCurrent = step.isCurrent;
          const isLocked = step.isLocked;

          let pillBg = colors.surface;
          let textColor = colors.muted;
          let borderColor = colors.line;
          let iconName: keyof typeof Ionicons.glyphMap = "ellipse-outline";
          let iconColor = colors.muted;

          if (isDone) {
            pillBg = colors.greenSoft;
            borderColor = colors.green;
            textColor = colors.green;
            iconName = "checkmark-circle";
            iconColor = colors.green;
          } else if (isCurrent) {
            pillBg = colors.primarySoft;
            borderColor = colors.primary;
            textColor = colors.primary;
            iconName = "radio-button-on";
            iconColor = colors.primary;
          } else if (isLocked) {
            pillBg = colors.graySoft;
            borderColor = colors.lineLight;
            textColor = colors.subtle;
            iconName = "lock-closed";
            iconColor = colors.subtle;
          }

          return (
            <View
              key={step.stage}
              style={[
                styles.stepPill,
                {
                  backgroundColor: pillBg,
                  borderColor,
                },
              ]}
            >
              <Ionicons name={iconName} size={11} color={iconColor} />
              <Text
                style={[
                  styles.stepText,
                  {
                    color: textColor,
                    fontWeight: isCurrent ? "700" : "600",
                  },
                ]}
                numberOfLines={1}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Helper text banner for current stage */}
      <View style={styles.guidanceBanner}>
        <Ionicons
          name={lifecycle.blockReason ? "information-circle" : "checkmark-circle"}
          size={14}
          color={lifecycle.blockReason ? colors.amber : colors.primary}
          style={{ marginTop: 1 }}
        />
        <Text
          style={[
            styles.guidanceText,
            { color: lifecycle.blockReason ? colors.inkSecondary : colors.ink },
          ]}
        >
          {lifecycle.instruction}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
    paddingVertical: 2,
  },
  stepsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  stepPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  stepText: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
  guidanceBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 5,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  guidanceText: {
    fontSize: 11,
    lineHeight: 15,
    flex: 1,
  },
  compactBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  compactText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
