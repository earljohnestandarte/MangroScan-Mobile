import { router } from "expo-router";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { FormSection } from "../../components/FormSection";
import { LoadingState } from "../../components/LoadingState";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { getFlightLifecycle } from "../../src/utils/flightLifecycle";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";

export default function DashboardScreen() {
  const { missions, missionsLoading, missionsError, flights, checklists, uploads, outbox, setSelectedMissionId, setSelectedFlightId } = useFieldApp();
  const flight = flights.find((candidate) => candidate.status === "flying")
    ?? flights.find((candidate) => candidate.status === "planned") ?? flights[0];
  const mission = missions.find((record) => record.id === flight?.missionId) ?? missions[0];
  const lifecycle = flight ? getFlightLifecycle(flight, checklists) : null;
  const workToSync = outbox.filter((record) => !["synced", "local_only"].includes(record.syncStatus)).length;
  const uploadsInProgress = uploads.filter((record) => record.syncStatus !== "synced").length;

  return <AppShell>
    <ScreenHeader title="Field operations"/>
    {missionsError && <Text accessibilityRole="alert" style={{ color: colors.inkSecondary }}>
      {mission ? `Showing downloaded work. ${missionsError}` : missionsError}
    </Text>}
    {missionsLoading && !mission ? <LoadingState label="Downloading assignments…"/> : mission ? <FormSection title="Current assignment">
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, { flex: 1 }]}>{mission.title}</Text>
        <StatusBadge status={mission.status}/>
      </View>
      <Text style={{ color: colors.inkSecondary }}>{[mission.code, mission.siteName, mission.plannedStart].filter(Boolean).join(" · ")}</Text>
      {flight && lifecycle && <Text style={{ color: colors.ink }}>{flight.code} · {lifecycle.stageName}</Text>}
      <PrimaryActionButton label={flight ? "Open assigned flight" : "Open mission"} onPress={() => {
        setSelectedMissionId(mission.id);
        setSelectedFlightId(flight?.id ?? "");
        router.push("/missions");
      }}/>
    </FormSection> : <EmptyState icon="navigate-outline" title="No assigned missions" message="Your approved assignments appear here after download."/>}
    {(workToSync > 0 || uploadsInProgress > 0) && <FormSection title="Pending work">
      {workToSync > 0 && <PrimaryActionButton label={`Open sync queue (${workToSync})`} variant="secondary" onPress={() => router.push("/sync")}/>}
      {uploadsInProgress > 0 && <PrimaryActionButton label={`Open capture uploads (${uploadsInProgress})`} variant="secondary" onPress={() => router.push("/uploads")}/>}
    </FormSection>}
  </AppShell>;
}
