import { Text, View } from "react-native";
import { colors, spacing, typography } from "../theme/theme";
import { ConnectionIndicator } from "./ConnectionIndicator";

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ gap: spacing.xs }}>
      <ConnectionIndicator />
      <Text
        accessibilityRole="header"
        style={{
          color: colors.ink,
          ...typography.display,
          marginTop: spacing.xxs,
        }}
      >
        {title}
      </Text>
      {subtitle && <Text
        style={{
          color: colors.muted,
          ...typography.caption,
          lineHeight: 20,
          maxWidth: 560,
        }}
        numberOfLines={2}
      >
        {subtitle}
      </Text>}
    </View>
  );
}
