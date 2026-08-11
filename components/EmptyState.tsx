import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";
import { PrimaryActionButton } from "./PrimaryActionButton";

export function EmptyState({
  title,
  message,
  icon,
  primaryAction,
  secondaryAction,
  footer,
}: {
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
  primaryAction?: {
    label: string;
    icon?: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    loading?: boolean;
  };
  secondaryAction?: {
    label: string;
    icon?: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    loading?: boolean;
  };
  footer?: ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.line,
        borderWidth: 1,
        borderRadius: radius.lg,
        padding: spacing.xl,
        alignItems: "center",
        gap: spacing.sm,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.surfaceAlt,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: spacing.xs,
          }}
        >
          <Ionicons name={icon} size={24} color={colors.muted} />
        </View>
      ) : null}
      <Text
        style={{
          color: colors.ink,
          fontSize: 17,
          fontWeight: "600",
          letterSpacing: -0.2,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          color: colors.muted,
          textAlign: "center",
          lineHeight: 20,
          fontSize: 14,
          maxWidth: 320,
        }}
      >
        {message}
      </Text>
      {primaryAction || secondaryAction ? (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: spacing.xs,
            justifyContent: "center",
            marginTop: spacing.xs,
          }}
        >
          {primaryAction ? (
            <PrimaryActionButton
              icon={primaryAction.icon}
              label={primaryAction.label}
              loading={primaryAction.loading}
              onPress={primaryAction.onPress}
            />
          ) : null}
          {secondaryAction ? (
            <PrimaryActionButton
              icon={secondaryAction.icon}
              label={secondaryAction.label}
              loading={secondaryAction.loading}
              onPress={secondaryAction.onPress}
              variant="secondary"
            />
          ) : null}
        </View>
      ) : null}
      {footer ? <View style={{ marginTop: spacing.xs }}>{footer}</View> : null}
    </View>
  );
}
