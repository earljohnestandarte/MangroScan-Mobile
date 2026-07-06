import { Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";
import { useFieldApp } from "../state/FieldAppContext";

export function ConnectionIndicator() {
  const { online, outbox, settings } = useFieldApp();
  const pending = outbox.filter((item) => item.syncStatus !== "synced").length;
  return (
    <View
      style={{
        alignSelf: "flex-start",
        flexDirection: "row",
        gap: spacing.xs,
        alignItems: "center",
        backgroundColor: online ? colors.greenSoft : colors.amberSoft,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
      }}
    >
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 7,
          backgroundColor: online ? colors.green : colors.amber,
        }}
      />
      <Text
        style={{
          color: online ? colors.green : colors.amber,
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 0.2,
        }}
      >
        {online ? "Online" : "Offline"} · {pending} pending
      </Text>
    </View>
  );
}
