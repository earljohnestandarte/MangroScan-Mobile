import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { ChecklistItem } from "../../components/ChecklistItem";
import { FieldInput, FormSection } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { StatusBadge } from "../../components/StatusBadge";
import { checklistTemplate } from "../../data/mockData";
import { friendlyErrorMessage } from "../../src/api/errorMessages";
import { getFlightLifecycle, latestChecklist } from "../../src/utils/flightLifecycle";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";
import type { ChecklistItemState, ChecklistType, FlightSession } from "../../types/domain";

// The first six inspection items map to the checklist write contract.
const requiredItems = checklistTemplate.slice(0, 6);

export default function ChecklistsScreen() {
  const { missions, flights, selectedMissionId, selectedFlightId, setSelectedMissionId, setSelectedFlightId } = useFieldApp();
  const mission = missions.find((record) => record.id === selectedMissionId) ?? missions[0];
  const missionFlights = flights.filter((flight) => flight.missionId === mission?.id);
  const selected = missionFlights.find((flight) => flight.id === selectedFlightId) ?? missionFlights[0];
  return <AppShell>
    <ScreenHeader title="Flight checklists"/>
    {mission ? <FormSection title="Assignment">
      <Text style={sharedStyles.label}>Mission</Text>
      <SegmentedChoice value={mission.id} options={missions.map((record) => ({ label: record.code, value: record.id }))}
        onChange={(id) => {
          setSelectedMissionId(id);
          setSelectedFlightId(flights.find((flight) => flight.missionId === id)?.id ?? "");
        }}/>
      {selected ? <>
        <Text style={sharedStyles.label}>Flight</Text>
        <SegmentedChoice value={selected.id} options={missionFlights.map((flight) => ({ label: flight.code, value: flight.id }))}
          onChange={setSelectedFlightId}/>
      </> : <Text>No assigned flight for this mission.</Text>}
    </FormSection> : <Text>Download an assigned mission to open its checklist.</Text>}
    {selected && <FlightInspection key={`${selected.id}:${selected.status}`} flight={selected}/>}
  </AppShell>;
}

function FlightInspection({ flight }: { flight: FlightSession }) {
  const { user, checklists, saveChecklist } = useFieldApp();
  const type: ChecklistType = flight.status === "planned" ? "pre-flight" : "post-flight";
  const lifecycle = getFlightLifecycle(flight, checklists);
  const [items, setItems] = useState<ChecklistItemState[]>(() => requiredItems.map((item) => ({ ...item, value: "unanswered" })));
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const latest = latestChecklist(checklists, flight.id, type);
  const canRecord = user.permissions?.includes("checklists.submit") ?? true;
  const canSubmit = canRecord && (flight.status === "planned" || lifecycle.canDoPostFlightChecklist);
  const remaining = items.filter((item) => item.value === "unanswered").length;

  const submit = async () => {
    if (saving || remaining || !canSubmit) return;
    setError("");
    setSaving(true);
    try {
      await saveChecklist({
        id: `chk-local-${Date.now()}`, missionId: flight.missionId, flightSessionId: flight.id, type,
        checkedBy: user.fullName, checkedAt: new Date().toISOString(),
        overallStatus: items.some((item) => item.value === "fail") ? "failed" : items.some((item) => item.value === "na") ? "conditional" : "passed",
        remarks: remarks.trim(), items, syncStatus: "pending_sync",
      });
      setSaved(true);
    } catch (failure) {
      setError(friendlyErrorMessage(failure));
    } finally {
      setSaving(false);
    }
  };

  return <FormSection title={type === "pre-flight" ? "Pre-flight checklist" : "Post-flight checklist"}>
    {latest && <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.xs }}>
      <Text style={{ color: colors.ink, flexShrink: 1 }}>Latest result</Text>
      <StatusBadge status={latest.overallStatus}/><StatusBadge status={latest.syncStatus}/>
    </View>}
    {!canRecord ? <Text style={{ color: colors.inkSecondary }}>Your role can view submitted checklist results.</Text> : flight.status === "flying" ? <>
      <Text style={{ color: colors.inkSecondary }}>Record landing and flight completion before submitting a post-flight checklist.</Text>
      <PrimaryActionButton label="Open mission" variant="secondary" onPress={() => router.push("/missions")}/>
    </> : saved ? <>
      <Text accessibilityLiveRegion="polite" style={{ color: colors.inkSecondary }}>
        {latest?.syncStatus === "synced" ? "Checklist saved." : "Checklist queued. Open Sync to submit it when connected."}
      </Text>
      <PrimaryActionButton label={lifecycle.canUploadFiles ? "Open capture uploads" : "Return to mission"}
        onPress={() => router.push(lifecycle.canUploadFiles ? "/uploads" : "/missions")}/>
      <PrimaryActionButton label="Record another checklist" variant="secondary" onPress={() => {
        setItems(requiredItems.map((item) => ({ ...item, value: "unanswered" })));
        setRemarks("");
        setSaved(false);
      }}/>
    </> : <>
      <Text style={{ color: colors.inkSecondary }}>{remaining ? `${remaining} items to check` : "All inspection items answered"}</Text>
      {items.map((item) => <ChecklistItem key={item.key} item={item}
        onChange={(value) => setItems((current) => current.map((row) => row.key === item.key ? { ...row, value } : row))}/>)}
      <FieldInput label="Notes (optional)" value={remarks} onChangeText={setRemarks} multiline/>
      {error && <Text accessibilityRole="alert" style={{ color: colors.red }}>{error}</Text>}
      <PrimaryActionButton label={saving ? "Saving checklist…" : "Save checklist"} onPress={() => void submit()} disabled={saving || remaining > 0}/>
    </>}
  </FormSection>;
}
