import { ActivityIndicator, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";

export function LoadingState({ label }: { label: string }) {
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
      <ActivityIndicator color={colors.primary} />
      <Text style={{ color: colors.muted, fontSize: 14 }}>{label}</Text>
    </View>
  );
}
