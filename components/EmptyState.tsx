import { Text, View } from "react-native";
import { colors, sharedStyles, spacing } from "../theme/theme";

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={[sharedStyles.card, { alignItems: "center", gap: spacing.sm }]}>
      <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>{title}</Text>
      <Text style={{ color: colors.muted, textAlign: "center", lineHeight: 20 }}>{message}</Text>
    </View>
  );
}
