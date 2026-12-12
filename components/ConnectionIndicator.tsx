import { Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";
import { useFieldApp } from "../state/FieldAppContext";

export function ConnectionIndicator() {
  const { online, outbox } = useFieldApp();
  const pending = outbox.filter((item) => !["synced", "local_only"].includes(item.syncStatus)).length;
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
        accessibilityLiveRegion="polite"
        style={{
          color: colors.ink,
          fontSize: 12,
          fontWeight: "600",
          letterSpacing: 0.2,
        }}
      >
        {online ? "Connected" : "Offline"}{pending ? ` · ${pending} queued` : ""}
      </Text>
    </View>
  );
}
