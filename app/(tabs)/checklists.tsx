import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { ChecklistItem } from "../../components/ChecklistItem";
import { FormSection, FieldInput } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { StatusBadge } from "../../components/StatusBadge";
import { checklistTemplate } from "../../data/mockData";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, spacing, getMatchingBorder } from "../../theme/theme";
import type {
  ChecklistItemState,
  ChecklistStatus,
  ChecklistType,
} from "../../types/domain";

export default function ChecklistsScreen() {
  const { missions, flights, user, saveChecklist, selectedMissionId } =
    useFieldApp();
  const [missionId, setMissionId] = useState(selectedMissionId);
  const flightOptions = flights.filter(
    (flight) => flight.missionId === missionId
  );
  const [flightSessionId, setFlightSessionId] = useState(
    flightOptions[0]?.id ?? flights[0]?.id ?? ""
  );
  const [type, setType] = useState<ChecklistType>("pre-flight");
  const [checkedBy, setCheckedBy] = useState(user.fullName);
  const [remarks, setRemarks] = useState("");
  const [items, setItems] = useState<ChecklistItemState[]>(
    checklistTemplate.map((item) => ({ ...item, value: "pass" }))
  );

  const overallStatus = useMemo<ChecklistStatus>(() => {
    if (items.some((item) => item.value === "fail")) return "failed";
    if (items.some((item) => item.value === "na")) return "conditional";
    return "passed";
  }, [items]);

  const submit = () => {
    saveChecklist({
      id: `chk-local-${Date.now()}`,
      missionId,
      flightSessionId,
      type,
      checkedBy,
      checkedAt: new Date().toLocaleString(),
      overallStatus,
      remarks,
      items,
      syncStatus: "pending_sync",
    });
    setRemarks("");
  };

  return (
    <AppShell>
      <ScreenHeader
        title="Flight Checklists"
        subtitle="Pre-flight and post-flight checklist workflow. Records are saved locally and queued for sync."
      />

      {/* Setup */}
      <FormSection title="Checklist setup">
        <Text style={sharedStyles.label}>Mission</Text>
        <SegmentedChoice
          value={missionId}
          onChange={(id) => {
            setMissionId(id);
            setFlightSessionId(
              flights.find((flight) => flight.missionId === id)?.id ?? ""
            );
          }}
          options={missions.map((mission) => ({
            label: mission.code,
            value: mission.id,
          }))}
        />
        <Text style={sharedStyles.label}>Flight session</Text>
        <SegmentedChoice
          value={flightSessionId}
          onChange={setFlightSessionId}
          options={(flightOptions.length ? flightOptions : flights).map(
            (flight) => ({ label: flight.code, value: flight.id })
          )}
        />
        <Text style={sharedStyles.label}>Checklist type</Text>
        <SegmentedChoice
          value={type}
          onChange={setType}
          options={[
            { label: "Pre-flight", value: "pre-flight" },
            { label: "Post-flight", value: "post-flight" },
          ]}
        />
        <FieldInput
          label="Checked by"
          value={checkedBy}
          onChangeText={setCheckedBy}
        />
      </FormSection>

      {/* Checklist items */}
      <View style={{ gap: spacing.xs }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            marginBottom: spacing.xxs,
          }}
        >
          <Ionicons name="list-outline" size={18} color={colors.ink} />
          <Text style={sharedStyles.sectionTitle}>Inspection items</Text>
        </View>
        {items.map((item) => (
          <ChecklistItem
            key={item.key}
            item={item}
            onChange={(value) =>
              setItems((state) =>
                state.map((current) =>
                  current.key === item.key
                    ? { ...current, value }
                    : current
                )
              )
            }
          />
        ))}
      </View>

      {/* Outcome */}
      <FormSection title="Outcome and remarks">
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            flexWrap: "wrap",
          }}
        >
          <Text style={sharedStyles.label}>Overall status</Text>
          <StatusBadge status={overallStatus} />
        </View>

        {overallStatus === "failed" ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xs,
              backgroundColor: colors.redSoft,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: getMatchingBorder(colors.redSoft),
              padding: spacing.sm,
            }}
          >
            <Ionicons name="alert-circle" size={18} color={colors.red} />
            <Text
              style={{
                color: colors.red,
                fontWeight: "600",
                fontSize: 14,
                flex: 1,
              }}
            >
              Flight cannot proceed until failed items are resolved.
            </Text>
          </View>
        ) : null}

        {overallStatus === "conditional" ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xs,
              backgroundColor: colors.amberSoft,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: getMatchingBorder(colors.amberSoft),
              padding: spacing.sm,
            }}
          >
            <Ionicons name="warning-outline" size={18} color={colors.amber} />
            <Text
              style={{
                color: colors.amber,
                fontWeight: "600",
                fontSize: 14,
                flex: 1,
              }}
            >
              Conditional readiness: supervisor review recommended before
              takeoff.
            </Text>
          </View>
        ) : null}

        <FieldInput
          label="Remarks"
          value={remarks}
          onChangeText={setRemarks}
          multiline
          placeholder="Record weather notes, battery issue, route confirmation, or corrective action."
        />
        <PrimaryActionButton
          label="Save Offline and Queue Sync"
          icon="save-outline"
          onPress={submit}
        />
      </FormSection>
    </AppShell>
  );
}
