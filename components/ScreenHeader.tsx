import { Text, View } from "react-native";
import { colors, spacing, typography } from "../theme/theme";
import { ConnectionIndicator } from "./ConnectionIndicator";

export function ScreenHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <ConnectionIndicator />
      <Text style={{ color: colors.ink, fontSize: typography.title, fontWeight: "900", letterSpacing: -0.8 }}>{title}</Text>
      <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22, maxWidth: 720 }}>{subtitle}</Text>
    </View>
  );
}
