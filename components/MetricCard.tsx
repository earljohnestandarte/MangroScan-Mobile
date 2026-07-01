import { Text, View } from "react-native";
import { colors, sharedStyles, spacing } from "../theme/theme";

export function MetricCard({ label, value, hint }: { label: string; value: string | number; hint: string }) {
  return (
    <View style={[sharedStyles.card, { flex: 1, minWidth: 160, gap: spacing.sm }]}>
      <Text style={sharedStyles.label}>{label}</Text>
      <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "900" }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 18 }}>{hint}</Text>
    </View>
  );
}
