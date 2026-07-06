import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { colors, radius, shadows, spacing, getMatchingBorder } from "../theme/theme";

// Helper to get soft background matching the accent color
function getSoftBgColor(accentColor?: string): string {
  if (!accentColor) return colors.primarySoft;
  
  const normalized = accentColor.toLowerCase();
  if (normalized === colors.primary.toLowerCase()) return colors.primarySoft;
  if (normalized === colors.secondary.toLowerCase()) return colors.secondarySoft;
  if (normalized === colors.teal.toLowerCase()) return colors.tealSoft;
  if (normalized === colors.blue.toLowerCase()) return colors.blueSoft;
  if (normalized === colors.amber.toLowerCase()) return colors.amberSoft;
  if (normalized === colors.red.toLowerCase()) return colors.redSoft;
  if (normalized === colors.purple.toLowerCase()) return colors.purpleSoft;
  if (normalized === colors.green.toLowerCase()) return colors.greenSoft;
  
  return colors.graySoft;
}

export function MetricCard({
  label,
  value,
  hint,
  icon,
  accentColor,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
}) {
  const accent = accentColor ?? colors.primary;
  const bgColor = getSoftBgColor(accent);

  return (
    <View
      style={{
        flex: 1,
        minWidth: 155,
        gap: spacing.xs,
        backgroundColor: bgColor,
        borderColor: getMatchingBorder(bgColor),
        borderWidth: 1,
        borderRadius: radius.lg,
        padding: spacing.md,
        ...shadows.md,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
        {icon ? (
          <Ionicons name={icon} size={15} color={accent} />
        ) : null}
        <Text style={{
          color: colors.inkSecondary,
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 0.5,
          textTransform: "uppercase"
        }}>{label}</Text>
      </View>
      <Text
        style={{
          color: colors.ink,
          fontSize: 30,
          fontWeight: "700",
          letterSpacing: -0.5,
        }}
      >
        {value}
      </Text>
      <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }}>
        {hint}
      </Text>
    </View>
  );
}
