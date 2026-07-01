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
        gap: spacing.sm,
        alignItems: "center",
        backgroundColor: online ? colors.greenSoft : colors.amberSoft,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.md,
        paddingVertical: 7
      }}
    >
      <View style={{ width: 9, height: 9, borderRadius: 9, backgroundColor: online ? colors.green : colors.amber }} />
      <Text style={{ color: online ? colors.green : colors.amber, fontSize: 12, fontWeight: "900" }}>
        {online ? "Online" : "Offline field mode"} · {pending} pending · Last sync {settings.lastSyncAt ?? "Never"}
      </Text>
    </View>
  );
}
