import { Text, View } from "react-native";
import { colors, radius, spacing, statusPalette } from "../theme/theme";

export function StatusBadge({ status }: { status: string }) {
  const palette = statusPalette[status] ?? statusPalette.pending;
  const displayLabel = status.replaceAll("_", " ");
  const formatted = displayLabel.charAt(0).toUpperCase() + displayLabel.slice(1);

  return (
    <View
      style={{
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xxs,
        backgroundColor: palette.bg,
        borderRadius: radius.sm,
        paddingHorizontal: spacing.xs,
        paddingVertical: 4,
      }}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: palette.dot,
        }}
      />
      <Text
        style={{
          color: palette.fg,
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 0.3,
        }}
      >
        {formatted}
      </Text>
    </View>
  );
}
