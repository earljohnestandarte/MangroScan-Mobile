import * as Crypto from "expo-crypto";
import { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { ChecklistItem } from "../../components/ChecklistItem";
import { FieldInput, FormSection } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { StatusBadge } from "../../components/StatusBadge";
import { useAuth } from "../../state/AuthContext";
import { checklistDraftItems } from "../../services/domainPolicies";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";
import type { ChecklistItemState, ChecklistStatus, ChecklistType } from "../../types/domain";

export default function ChecklistsScreen() {
  const { user } = useAuth();
  const { missions, flights, checklistTemplates, checklists, saveChecklist, selectedMissionId } = useFieldApp();
  const [missionId, setMissionId] = useState(selectedMissionId);
  const missionFlights = flights.filter((flight) => flight.missionId === missionId);
  const [flightSessionId, setFlightSessionId] = useState(missionFlights[0]?.id ?? "");
  const [type, setType] = useState<ChecklistType>("pre_flight");
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);
  const template = checklistTemplates.find((item) => item.type === type);
  const existing = checklists.find((item) => item.flightSessionId === flightSessionId && item.type === type);
  const [items, setItems] = useState<ChecklistItemState[]>([]);

  useEffect(() => {
    setItems(checklistDraftItems(template, existing));
    setRemarks(existing?.remarks ?? "");
  }, [existing, template]);

  useEffect(() => {
    if (!missionFlights.some((flight) => flight.id === flightSessionId)) {
      setFlightSessionId(missionFlights[0]?.id ?? "");
    }
  }, [flightSessionId, missionFlights]);

  const overallStatus = useMemo<ChecklistStatus>(() => {
    if (items.some((item) => item.required && item.value === "fail")) return "failed";
    if (items.some((item) => item.required && item.value === "na")) return "conditional";
    return "passed";
  }, [items]);
  const selectedFlight = flights.find((flight) => flight.id === flightSessionId);
  const checklistAllowed = Boolean(
    selectedFlight
    && selectedFlight.reviewStatus === "approved"
    && ["downloaded", "in_progress", "completed"].includes(selectedFlight.status)
  );

  const submit = async () => {
    if (!user || !missionId || !flightSessionId || !items.length) return;
    const timestamp = new Date().toISOString();
    setSaving(true);
    try {
      await saveChecklist({
        localId: existing?.localId ?? Crypto.randomUUID(),
        serverId: existing?.serverId,
        missionId,
        flightSessionId,
        templateId: template?.id,
        type,
        checkedBy: user.id,
        checkedAt: existing?.checkedAt ?? timestamp,
        overallStatus,
        remarks,
        items,
        updatedAt: timestamp,
        serverUpdatedAt: existing?.serverUpdatedAt,
        syncStatus: "pending",
      });
    } catch {
      // The global feedback layer presents the actionable persistence error.
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <ScreenHeader title="Flight Checklists" subtitle="Server-defined pre-flight and post-flight forms that remain editable offline." />
      {!missions.length ? (
        <Text style={{ color: colors.muted }}>Download a mission before creating a checklist.</Text>
      ) : (
        <>
          <FormSection title="Checklist setup">
            <Text style={sharedStyles.label}>Mission</Text>
            <SegmentedChoice
              value={missionId}
              onChange={(id) => {
                setMissionId(id);
                setFlightSessionId(flights.find((flight) => flight.missionId === id)?.id ?? "");
              }}
              options={missions.map((mission) => ({ label: mission.code, value: mission.id }))}
            />
            <Text style={sharedStyles.label}>Flight session</Text>
            <SegmentedChoice value={flightSessionId} onChange={setFlightSessionId} options={missionFlights.map((flight) => ({ label: flight.code, value: flight.id }))} />
            <Text style={sharedStyles.label}>Checklist type</Text>
            <SegmentedChoice
              value={type}
              onChange={setType}
              options={[
                { label: "Pre-flight", value: "pre_flight" },
                { label: "Post-flight", value: "post_flight" },
              ]}
            />
            <Text style={{ color: colors.muted }}>{existing ? "Resuming saved record" : template?.name ?? "No active template downloaded"}</Text>
            <Text style={{ color: colors.primary, fontWeight: "600" }}>
              {items.filter((item) => item.value !== "na").length}/{items.length} items answered
            </Text>
            {!checklistAllowed ? <Text style={{ color: colors.red }}>Only an approved, downloaded flight can accept field checklists.</Text> : null}
          </FormSection>
          <View style={{ gap: spacing.xs }}>
            {items.map((item) => (
              <ChecklistItem
                key={item.key}
                item={item}
                onChange={(value) => setItems((values) => values.map((current) => current.key === item.key ? { ...current, value } : current))}
              />
            ))}
          </View>
          <FormSection title="Outcome and remarks">
            <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
              <Text style={sharedStyles.label}>Overall status</Text>
              <StatusBadge status={overallStatus} />
            </View>
            <FieldInput label="Remarks" value={remarks} onChangeText={setRemarks} multiline />
            <PrimaryActionButton
              disabled={!checklistAllowed}
              icon="save-outline"
              label={saving ? "Saving…" : existing ? "Update Offline Record" : "Save Offline and Queue Sync"}
              loading={saving}
              onPress={() => void submit()}
            />
          </FormSection>
        </>
      )}
    </AppShell>
  );
}
