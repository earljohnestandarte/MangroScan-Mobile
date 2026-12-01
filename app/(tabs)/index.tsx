import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, View, Image, Pressable, useWindowDimensions } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { LoadingState } from "../../components/LoadingState";
import { MetricCard } from "../../components/MetricCard";
import { MissionCard } from "../../components/MissionCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { getFlightLifecycle } from "../../src/utils/flightLifecycle";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, spacing, shadows } from "../../theme/theme";

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const {
    missions,
    missionsLoading,
    missionsError,
    flights,
    checklists,
    uploads,
    outbox,
    selectedMissionId,
    setSelectedMissionId,
    syncNow,
  } = useFieldApp();
  const activeMission =
    missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const pendingChecklists = checklists.filter(
    (item) => item.syncStatus !== "synced"
  ).length;
  const failedUploads = uploads.filter(
    (item) => item.syncStatus === "failed"
  ).length;
  const pendingSync = outbox.filter(
    (item) => item.syncStatus !== "synced"
  ).length;
  const todaysFlights = flights.filter(
    (flight) => flight.status === "planned" || flight.status === "flying"
  );

  const activeProgress = activeMission
    ? activeMission.coverageTarget > 0
      ? Math.min(activeMission.coverageCompleted / activeMission.coverageTarget, 1)
      : 0
    : 0;

  return (
    <AppShell>
      <ScreenHeader
        title="MangroScan Field"
        subtitle="Offline-first companion for drone operators and validators — checklists, flight notes, recorded data, and sync."
      />

      {/* Metric row */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <MetricCard
          label="Today's sorties"
          value={todaysFlights.length}
          hint="Planned or active flights"
          icon="airplane-outline"
          accentColor={colors.teal}
        />
        <MetricCard
          label="Pending checklists"
          value={pendingChecklists}
          hint="Saved locally, waiting sync"
          icon="checkbox-outline"
          accentColor={colors.amber}
        />
        <MetricCard
          label="Pending uploads"
          value={
            uploads.filter((item) => item.syncStatus !== "synced").length
          }
          hint={`${failedUploads} failed — needs retry`}
          icon="cloud-upload-outline"
          accentColor={colors.blue}
        />
        <MetricCard
          label="Outbox items"
          value={pendingSync}
          hint="Checklists, flights, uploads, validations"
          icon="file-tray-stacked-outline"
          accentColor={colors.purple}
        />
      </View>

      {/* Main content */}
      <View
        style={{
          flexDirection: width >= 900 ? "row" : "column",
          gap: spacing.lg,
        }}
      >
        {/* Left column */}
        <View style={{ flex: 1, gap: spacing.md }}>
          <Text style={sharedStyles.sectionTitle}>Active mission</Text>
          {activeMission ? (
            <Pressable
              onPress={() => router.push("/missions")}
              style={({ pressed }) => ({
                backgroundColor: colors.surface,
                borderColor: colors.lineLight,
                borderWidth: 1,
                borderRadius: radius.lg,
                overflow: "hidden",
                opacity: pressed ? 0.95 : 1,
                ...shadows.lg,
              })}
            >
              {/* Cover aerial image */}
              <Image 
                source={require("../../assets/images/mangrove-aerial.png")} 
                style={{ height: 140, width: "100%" }}
                resizeMode="cover"
              />
              
              {/* Card details */}
              <View style={{ padding: spacing.md, gap: spacing.sm }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm, alignItems: "flex-start" }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "600", letterSpacing: 0.4 }}>
                      {activeMission.code}
                    </Text>
                    <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "700", letterSpacing: -0.2 }}>
                      {activeMission.title}
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 13 }}>
                      {activeMission.siteName}
                    </Text>
                  </View>
                  <StatusBadge status={activeMission.status} />
                </View>

                {/* Progress bar */}
                <View style={{ gap: spacing.xxs }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "500" }}>
                      {activeMission.coverageCompleted}/{activeMission.coverageTarget} ha
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "500" }}>
                      {Math.round(activeProgress * 100)}%
                    </Text>
                  </View>
                  <View style={{ height: 4, backgroundColor: colors.lineLight, borderRadius: radius.pill, overflow: "hidden" }}>
                    <View style={{ width: `${Math.round(activeProgress * 100)}%`, height: 4, backgroundColor: colors.primary, borderRadius: radius.pill }} />
                  </View>
                </View>

                {/* Footer */}
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: spacing.xs, paddingTop: spacing.xs, borderTopWidth: 1, borderTopColor: colors.lineLight }}>
                  <Text style={{ color: colors.inkSecondary, fontSize: 12, fontWeight: "500" }}>
                    {activeMission.assignedDrone}
                  </Text>
                  <StatusBadge status={activeMission.syncStatus} />
                </View>
              </View>
            </Pressable>
          ) : null}

          {/* Quick actions */}
          <View style={[sharedStyles.card, { gap: spacing.md }]}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}
            >
              <Ionicons name="flash-outline" size={18} color={colors.ink} />
              <Text style={sharedStyles.sectionTitle}>Quick field actions</Text>
            </View>
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}
            >
              <PrimaryActionButton
                label="Start Checklist"
                icon="checkbox-outline"
                onPress={() => router.push("/checklists")}
              />
              <PrimaryActionButton
                label="Import Data"
                variant="secondary"
                icon="cloud-upload-outline"
                onPress={() => router.push("/uploads")}
              />
              <PrimaryActionButton
                label="Sync Now"
                variant="secondary"
                icon="sync-outline"
                onPress={syncNow}
              />
            </View>
          </View>
        </View>

        {/* Right column */}
        <View style={{ flex: 1, gap: spacing.md }}>
          <View
            style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}
          >
            <Text style={sharedStyles.sectionTitle}>Mission offline cache</Text>
            <View
              style={{
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.pill,
                paddingHorizontal: spacing.xs,
                paddingVertical: 2,
              }}
            >
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 11,
                  fontWeight: "600",
                }}
              >
                {missions.length}
              </Text>
            </View>
          </View>
          {missionsError ? (
            <Text style={{ color: colors.amber, fontSize: 12 }}>
              {missions.length > 0 ? `Showing cached data — ${missionsError}` : missionsError}
            </Text>
          ) : null}
          {missionsLoading && missions.length === 0 ? (
            <LoadingState label="Downloading your assigned missions..." />
          ) : missions.length === 0 ? (
            <EmptyState
              icon="navigate-outline"
              title="No missions downloaded"
              message="You have no approved missions assigned yet, or none have synced to this device."
            />
          ) : (
            missions.map((mission) => {
              const missionFlights = flights.filter((f) => f.missionId === mission.id);
              let stageBadge: string | undefined;
              if (missionFlights.length > 0) {
                const lifecycles = missionFlights.map((f) => getFlightLifecycle(f, checklists));
                const active = lifecycles.find((l) => l.stage < 5) ?? lifecycles[lifecycles.length - 1];
                stageBadge = `Stage ${active.stage}/5`;
              }
              return (
                <MissionCard
                  key={mission.id}
                  mission={mission}
                  selected={mission.id === selectedMissionId}
                  stageBadge={stageBadge}
                  onPress={() => setSelectedMissionId(mission.id)}
                />
              );
            })
          )}
        </View>
      </View>

      {/* Recent field queue */}
      <View style={[sharedStyles.card, { gap: spacing.sm }]}>
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}
        >
          <Ionicons name="time-outline" size={18} color={colors.ink} />
          <Text style={sharedStyles.sectionTitle}>Recent field queue</Text>
        </View>
        {outbox.slice(0, 4).map((item, index) => (
          <View
            key={item.localId}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              gap: spacing.sm,
              alignItems: "center",
              paddingTop: index > 0 ? spacing.sm : 0,
              borderTopWidth: index > 0 ? 1 : 0,
              borderTopColor: colors.lineLight,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                style={{
                  color: colors.ink,
                  fontWeight: "600",
                  fontSize: 14,
                }}
              >
                {item.entityType.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase())}{" "}
                · {item.operationType}
              </Text>
              <Text style={{ color: colors.subtle, fontSize: 12 }}>
                {item.updatedAt}
              </Text>
            </View>
            <StatusBadge status={item.syncStatus} />
          </View>
        ))}
      </View>
    </AppShell>
  );
}
