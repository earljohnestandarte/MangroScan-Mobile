import { Text, View } from "react-native";
import { radius, spacing, statusPalette } from "../theme/theme";

export function StatusBadge({ status }: { status: string }) {
  const palette = statusPalette[status] ?? statusPalette.pending;
  return (
    <View
      style={{
        alignSelf: "flex-start",
        backgroundColor: palette.bg,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.sm,
        paddingVertical: 5
      }}
    >
      <Text style={{ color: palette.fg, fontSize: 11, fontWeight: "800", textTransform: "uppercase" }}>
        {status.replaceAll("_", " ")}
      </Text>
    </View>
  );
}
