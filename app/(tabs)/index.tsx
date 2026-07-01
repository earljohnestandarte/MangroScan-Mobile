import { router } from "expo-router";
import { Text, View, useWindowDimensions } from "react-native";
import { AppShell } from "../../components/AppShell";
import { MetricCard } from "../../components/MetricCard";
import { MissionCard } from "../../components/MissionCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const { missions, flights, checklists, uploads, outbox, selectedMissionId, setSelectedMissionId, syncNow } = useFieldApp();
  const activeMission = missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const pendingChecklists = checklists.filter((item) => item.syncStatus !== "synced").length;
  const failedUploads = uploads.filter((item) => item.syncStatus === "failed").length;
  const pendingSync = outbox.filter((item) => item.syncStatus !== "synced").length;
  const todaysFlights = flights.filter((flight) => flight.status === "planned" || flight.status === "flying");

  return (
    <AppShell>
      <ScreenHeader
        title="MangroScan Field"
        subtitle="Offline-first iPad companion for drone operators and validators handling checklists, flight notes, recorded data, and sync."
      />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
        <MetricCard label="Today’s sorties" value={todaysFlights.length} hint="Planned or active flight sessions" />
        <MetricCard label="Pending checklists" value={pendingChecklists} hint="Saved locally or waiting for sync" />
        <MetricCard label="Pending uploads" value={uploads.filter((item) => item.syncStatus !== "synced").length} hint={`${failedUploads} failed upload needs retry`} />
        <MetricCard label="Outbox items" value={pendingSync} hint="Checklist, flight, upload, and validation records" />
      </View>

      <View style={{ flexDirection: width >= 900 ? "row" : "column", gap: spacing.lg }}>
        <View style={{ flex: 1, gap: spacing.md }}>
          <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Active mission</Text>
          {activeMission ? (
            <MissionCard mission={activeMission} selected onPress={() => router.push("/missions")} />
          ) : null}
          <View style={[sharedStyles.card, { gap: spacing.md }]}>
            <Text style={{ color: colors.ink, fontSize: 17, fontWeight: "900" }}>Quick field actions</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
              <PrimaryActionButton label="Start Checklist" onPress={() => router.push("/checklists")} />
              <PrimaryActionButton label="Import Data" variant="secondary" onPress={() => router.push("/uploads")} />
              <PrimaryActionButton label="Sync Now" variant="secondary" onPress={syncNow} />
            </View>
          </View>
        </View>

        <View style={{ flex: 1, gap: spacing.md }}>
          <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Mission offline cache</Text>
          {missions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} selected={mission.id === selectedMissionId} onPress={() => setSelectedMissionId(mission.id)} />
          ))}
        </View>
      </View>

      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>Recent field queue</Text>
        {outbox.slice(0, 4).map((item) => (
          <View key={item.localId} style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md, alignItems: "center" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.ink, fontWeight: "800" }}>{item.entityType.replaceAll("_", " ")} · {item.operationType}</Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>{item.updatedAt}</Text>
            </View>
            <StatusBadge status={item.syncStatus} />
          </View>
        ))}
      </View>
    </AppShell>
  );
}
