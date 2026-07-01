import { Pressable, Text, View } from "react-native";
import type { Mission } from "../types/domain";
import { colors, sharedStyles, spacing } from "../theme/theme";
import { StatusBadge } from "./StatusBadge";

export function MissionCard({ mission, selected, onPress }: { mission: Mission; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        sharedStyles.card,
        {
          borderColor: selected ? colors.green : colors.line,
          backgroundColor: selected ? "#fbfffc" : colors.surface,
          opacity: pressed ? 0.9 : 1,
          gap: spacing.md
        }
      ]}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "800" }}>{mission.code}</Text>
          <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>{mission.title}</Text>
          <Text style={{ color: colors.muted, fontSize: 13 }}>{mission.siteName}</Text>
        </View>
        <StatusBadge status={mission.status} />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <StatusBadge status={mission.syncStatus} />
        <Text style={{ color: colors.muted, fontWeight: "700", alignSelf: "center" }}>
          {mission.coverageCompleted}/{mission.coverageTarget} ha · {mission.assignedDrone}
        </Text>
      </View>
    </Pressable>
  );
}
