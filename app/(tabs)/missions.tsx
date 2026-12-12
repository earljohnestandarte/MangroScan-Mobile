import { router } from "expo-router";
import { useState } from "react";
import { Linking, Modal, StyleSheet, Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { FieldInput, FormSection } from "../../components/FormSection";
import { LoadingState } from "../../components/LoadingState";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { StatusBadge } from "../../components/StatusBadge";
import { friendlyErrorMessage } from "../../src/api/errorMessages";
import { getFlightLifecycle } from "../../src/utils/flightLifecycle";
import { useFieldApp } from "../../state/FieldAppContext";
import { useToast } from "../../state/ToastContext";
import { colors, radius, sharedStyles, spacing } from "../../theme/theme";
import type { FlightSession } from "../../types/domain";

type FlightAction = "start" | "complete" | "aborted" | "failed";
const actionTitles: Record<FlightAction, string> = {
  start: "Record takeoff", complete: "Record flight completion", aborted: "Abort flight", failed: "Mark flight failed",
};

export default function MissionsScreen() {
  const toast = useToast();
  const {
    missions, missionsLoading, missionsError, flights, checklists, selectedMissionId, selectedFlightId,
    setSelectedMissionId, setSelectedFlightId, setSelectedChecklistType, startFlight, completeFlight, failFlight, user,
  } = useFieldApp();
  const [target, setTarget] = useState<{ flight: FlightSession; action: FlightAction }>();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mission = missions.find((record) => record.id === selectedMissionId) ?? missions[0];
  const missionFlights = flights.filter((flight) => flight.missionId === mission?.id);
  const flight = missionFlights.find((record) => record.id === selectedFlightId) ?? missionFlights[0];
  const lifecycle = flight ? getFlightLifecycle(flight, checklists) : null;
  const requiresReason = target?.action === "aborted" || target?.action === "failed";
  const can = (permission: string) => user.permissions?.includes(permission) ?? true;

  const openAction = (selected: FlightSession, action: FlightAction) => {
    setReason("");
    setError("");
    setTarget({ flight: selected, action });
  };
  const confirm = async () => {
    if (!target || busy || (requiresReason && !reason.trim())) return;
    setError("");
    setBusy(true);
    try {
      if (target.action === "start") await startFlight(target.flight.id);
      else if (target.action === "complete") await completeFlight(target.flight.id);
      else await failFlight(target.flight.id, target.action, reason.trim());
      setTarget(undefined);
    } catch (failure) {
      setError(friendlyErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  const goToChecklist = (selected: FlightSession) => {
    setSelectedFlightId(selected.id);
    setSelectedChecklistType(selected.status === "planned" ? "pre-flight" : "post-flight");
    router.push("/checklists");
  };

  return <AppShell>
    <ScreenHeader title="Missions"/>
    {missionsError && <Text accessibilityRole="alert" style={styles.message}>
      {mission ? `Showing the last downloaded assignments. ${missionsError}` : missionsError}
    </Text>}
    {missionsLoading && !mission && <LoadingState label="Downloading assignments…"/>}
    {!missionsLoading && !mission && <EmptyState icon="navigate-outline" title="No assigned missions" message="Your approved assignments will appear here."/>}
    {mission && <>
      <FormSection title="Assigned missions">
        <SegmentedChoice value={mission.id} onChange={(id) => {
          setSelectedMissionId(id);
          setSelectedFlightId(flights.find((candidate) => candidate.missionId === id)?.id ?? "");
        }} options={missions.map((record) => ({ label: record.code, value: record.id }))}/>
        <View style={styles.row}>
          <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, styles.grow]}>{mission.title}</Text><StatusBadge status={mission.status}/>
        </View>
        <Text style={styles.message}>{[mission.siteName, mission.plannedStart].filter(Boolean).join(" · ")}</Text>
        {mission.objective && <Text style={styles.body}>{mission.objective}</Text>}
        {mission.centerCoordinates && <PrimaryActionButton variant="secondary" label="Open site coordinates on map" icon="map-outline"
          onPress={() => {
            const [lat, lon] = mission.centerCoordinates.split(",").map((value) => Number(value.trim()));
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
            void Linking.openURL(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`)
              .catch(() => toast.showError("The map could not open. Check your connection."));
          }}/>}
      </FormSection>
      <FormSection title="Assigned flights">
        {flight && lifecycle ? <>
          <SegmentedChoice value={flight.id} onChange={setSelectedFlightId}
            options={missionFlights.map((candidate) => ({ label: candidate.code, value: candidate.id }))}/>
          <View style={styles.row}>
            <Text style={[styles.body, styles.grow]}>{[flight.drone, flight.flightMode === "manual" ? "Manual" : flight.flightMode === "autonomous" ? "Autonomous plan" : null,
              flight.flightMode === "autonomous" && flight.plannedAltitude ? `${flight.plannedAltitude} m planned altitude` : null].filter(Boolean).join(" · ")}</Text>
            <StatusBadge status={flight.status}/>
          </View>
          {flight.syncStatus !== "synced" && <StatusBadge status={flight.syncStatus}/>}
          <Text style={styles.message}>{lifecycle.instruction}</Text>
          {flight.status === "planned" && can("checklists.submit") && <PrimaryActionButton label={lifecycle.canStartFlight ? "Review pre-flight checks" : "Open pre-flight checklist"}
            onPress={() => goToChecklist(flight)} variant={lifecycle.canStartFlight ? "secondary" : "primary"}/>}
          {lifecycle.canStartFlight && can("flights.start") && <PrimaryActionButton label="Record takeoff" onPress={() => openAction(flight, "start")}/>}
          {lifecycle.canCompleteFlight && can("flights.complete") && <>
            <PrimaryActionButton label="Record flight completion" onPress={() => openAction(flight, "complete")}/>
            <View style={styles.actions}>
              <PrimaryActionButton label="Abort flight" variant="secondary" onPress={() => openAction(flight, "aborted")}/>
              <PrimaryActionButton label="Mark flight failed" variant="secondary" onPress={() => openAction(flight, "failed")}/>
            </View>
          </>}
          {lifecycle.canDoPostFlightChecklist && can("checklists.submit") && <PrimaryActionButton
            label={lifecycle.hasPostFlightChecklist ? "Review post-flight checks" : "Open post-flight checklist"}
            onPress={() => goToChecklist(flight)} variant={lifecycle.canUploadFiles ? "secondary" : "primary"}/>}
          {lifecycle.canUploadFiles && can("media.upload") && <PrimaryActionButton label="Upload captures" onPress={() => {
            setSelectedFlightId(flight.id);
            router.push("/uploads");
          }}/>}
        </> : <Text style={styles.message}>No flights are assigned to you for this mission.</Text>}
      </FormSection>
    </>}
    <Modal visible={Boolean(target)} transparent animationType="none" onRequestClose={() => { if (!busy) setTarget(undefined); }}>
      {target && <View style={styles.backdrop} accessibilityViewIsModal>
        <View style={styles.dialog}>
          <Text accessibilityRole="header" style={sharedStyles.sectionTitle}>{actionTitles[target.action]}</Text>
          <Text style={styles.body}>Confirm the status change for {target.flight.code}.</Text>
          {requiresReason && <FieldInput label="Reason" multiline value={reason} onChangeText={setReason}/>}
          {error && <Text accessibilityRole="alert" style={{ color: colors.red }}>{error}</Text>}
          <View style={styles.actions}>
            <PrimaryActionButton label="Cancel" variant="secondary" disabled={busy} onPress={() => setTarget(undefined)}/>
            <PrimaryActionButton label={busy ? "Saving…" : "Confirm"} variant={requiresReason ? "danger" : "primary"}
              disabled={busy || (requiresReason && !reason.trim())} onPress={() => void confirm()}/>
          </View>
        </View>
      </View>}
    </Modal>
  </AppShell>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  grow: { flex: 1 },
  body: { color: colors.ink, fontSize: 15, lineHeight: 22 },
  message: { color: colors.inkSecondary, fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.overlay, padding: spacing.md },
  dialog: { width: "100%", maxWidth: 440, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, gap: spacing.md },
});
