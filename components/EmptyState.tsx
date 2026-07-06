import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";

export function EmptyState({
  title,
  message,
  icon,
}: {
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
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
    </View>
  );
}
