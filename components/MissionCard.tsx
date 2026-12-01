import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable, Text, View } from "react-native";
import { colors, radius, spacing, statusPalette, shadows, getMatchingBorder } from "../theme/theme";

export function MissionCard({
  mission,
  selected,
  onPress,
  stageBadge,
}: {
  mission: {
    id: string;
    code: string;
    title: string;
    siteName: string;
    status: string;
    syncStatus: string;
    coverageCompleted: number;
    coverageTarget: number;
    assignedDrone: string;
    offlineAvailable: boolean;
  };
  selected?: boolean;
  onPress: () => void;
  stageBadge?: string;
}) {
  const statusColor = statusPalette[mission.status]?.fg ?? colors.gray;
  const statusBg = statusPalette[mission.status]?.bg ?? colors.graySoft;
  
  const progress =
    mission.coverageTarget > 0
      ? Math.min(mission.coverageCompleted / mission.coverageTarget, 1)
      : 0;
  const syncPalette = statusPalette[mission.syncStatus] ?? statusPalette.pending;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => ({
        backgroundColor: statusBg,
        borderColor: selected ? colors.primary : getMatchingBorder(statusBg),
        borderWidth: selected ? 2 : 1,
        borderRadius: radius.lg,
        padding: spacing.md,
        opacity: pressed ? 0.92 : 1,
        gap: spacing.sm,
        ...shadows.md,
      })}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{
              color: colors.muted,
              fontSize: 11,
              fontWeight: "600",
              letterSpacing: 0.4,
            }}
          >
            {mission.code}
          </Text>
          <Text
            style={{
              color: colors.ink,
              fontSize: 16,
              fontWeight: "600",
              letterSpacing: -0.2,
            }}
          >
            {mission.title}
          </Text>
          <Text style={{ color: colors.inkSecondary, fontSize: 13 }}>
            {mission.siteName}
          </Text>
        </View>
        {/* Status & Stage */}
        <View style={{ alignItems: "flex-end", gap: spacing.xxs }}>
          <View
            style={{
              alignSelf: "flex-start",
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xxs,
              backgroundColor: colors.white,
              borderRadius: radius.sm,
              paddingHorizontal: spacing.xs,
              paddingVertical: 4,
              borderWidth: 1,
              borderColor: colors.lineLight,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: statusColor,
              }}
            />
            <Text
              style={{
                color: statusColor,
                fontSize: 11,
                fontWeight: "600",
                letterSpacing: 0.3,
              }}
            >
              {mission.status.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase())}
            </Text>
          </View>
          {stageBadge ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                backgroundColor: colors.surface,
                borderRadius: radius.sm,
                paddingHorizontal: spacing.xs,
                paddingVertical: 3,
                borderWidth: 1,
                borderColor: colors.lineLight,
              }}
            >
              <Ionicons name="git-commit-outline" size={11} color={colors.primary} />
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 10,
                  fontWeight: "700",
                }}
              >
                {stageBadge}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Coverage bar */}
      <View style={{ gap: spacing.xxs }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: colors.inkSecondary, fontSize: 12, fontWeight: "500" }}>
            {mission.coverageCompleted}/{mission.coverageTarget} ha
          </Text>
          <Text style={{ color: colors.inkSecondary, fontSize: 12, fontWeight: "500" }}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
        <View
          style={{
            height: 4,
            backgroundColor: colors.white,
            borderRadius: radius.pill,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${Math.round(progress * 100)}%`,
              height: 4,
              backgroundColor: colors.primary,
              borderRadius: radius.pill,
            }}
          />
        </View>
      </View>

      {/* Footer */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.xs,
          flexWrap: "wrap",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xxs,
            backgroundColor: colors.white,
            borderRadius: radius.sm,
            paddingHorizontal: spacing.xs,
            paddingVertical: 3,
            borderWidth: 1,
            borderColor: colors.lineLight,
          }}
        >
          <View
            style={{
              width: 5,
              height: 5,
              borderRadius: 3,
              backgroundColor: syncPalette.dot,
            }}
          />
          <Text style={{ color: syncPalette.fg, fontSize: 10, fontWeight: "600" }}>
            {mission.syncStatus.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase())}
          </Text>
        </View>
        <Text style={{ color: colors.inkSecondary, fontSize: 12, fontWeight: "500" }}>
          {mission.assignedDrone}
        </Text>
      </View>
    </Pressable>
  );
}
