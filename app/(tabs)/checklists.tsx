import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { ChecklistItem } from "../../components/ChecklistItem";
import { FlightLifecycleIndicator } from "../../components/FlightLifecycleIndicator";
import { FormSection, FieldInput } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { StatusBadge } from "../../components/StatusBadge";
import { checklistTemplate } from "../../data/mockData";
import { getFlightLifecycle } from "../../src/utils/flightLifecycle";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, spacing, getMatchingBorder } from "../../theme/theme";
import type {
  ChecklistItemState,
  ChecklistStatus,
  ChecklistType,
} from "../../types/domain";

export default function ChecklistsScreen() {
  const {
    missions,
    flights,
    checklists,
    user,
    saveChecklist,
    selectedMissionId,
    selectedFlightId,
    selectedChecklistType,
    setSelectedMissionId,
    setSelectedFlightId,
    setSelectedChecklistType,
  } = useFieldApp();

  const [missionId, setMissionId] = useState(selectedMissionId || missions[0]?.id || "");
  const flightOptions = flights.filter(
    (flight) => flight.missionId === missionId
  );
  const [flightSessionId, setFlightSessionId] = useState(
    selectedFlightId || flightOptions[0]?.id || flights[0]?.id || ""
  );
  const [type, setType] = useState<ChecklistType>(selectedChecklistType || "pre-flight");
  const [checkedBy, setCheckedBy] = useState(user.fullName);
  const [remarks, setRemarks] = useState("");
  const [items, setItems] = useState<ChecklistItemState[]>(
    checklistTemplate.map((item) => ({ ...item, value: "pass" }))
  );
  const [lastSavedType, setLastSavedType] = useState<ChecklistType | null>(null);

  // Sync when selected flight/mission/type updates from outside (e.g. from missions or uploads navigation)
  useEffect(() => {
    if (selectedMissionId) {
      setMissionId(selectedMissionId);
    }
  }, [selectedMissionId]);

  useEffect(() => {
    if (selectedFlightId) {
      setFlightSessionId(selectedFlightId);
    }
  }, [selectedFlightId]);

  useEffect(() => {
    if (selectedChecklistType) {
      setType(selectedChecklistType);
    }
  }, [selectedChecklistType]);

  const currentFlight = flights.find((f) => f.id === flightSessionId);
  const lifecycle = currentFlight ? getFlightLifecycle(currentFlight, checklists) : null;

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
    setLastSavedType(type);
    setRemarks("");
  };

  return (
    <AppShell>
      <ScreenHeader
        title="Flight Checklists"
        subtitle="Pre-flight and post-flight checklist workflow. Records are saved locally and queued for sync."
      />

      {/* Stage Context Banner */}
      <View
        style={{
          backgroundColor: type === "pre-flight" ? colors.primarySoft : colors.blueSoft,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: getMatchingBorder(type === "pre-flight" ? colors.primarySoft : colors.blueSoft),
          padding: spacing.sm,
          flexDirection: "row",
          gap: spacing.sm,
          alignItems: "center",
        }}
      >
        <Ionicons
          name={type === "pre-flight" ? "shield-checkmark-outline" : "clipboard-outline"}
          size={24}
          color={type === "pre-flight" ? colors.primary : colors.blue}
        />
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{
              fontWeight: "700",
              fontSize: 13,
              color: type === "pre-flight" ? colors.primary : colors.blue,
            }}
          >
            {type === "pre-flight"
              ? "Stage 1 of 5: Pre-Flight Safety Checklist"
              : "Stage 3 of 5: Post-Flight Verification Checklist"}
          </Text>
          <Text style={{ fontSize: 12, color: colors.ink, lineHeight: 16 }}>
            {type === "pre-flight"
              ? "In order to start this mission, you must complete the pre-flight checklist."
              : "In order to upload files or complete this flight, you must perform the post-flight checklist first."}
          </Text>
        </View>
        {lifecycle ? <FlightLifecycleIndicator compact lifecycle={lifecycle} /> : null}
      </View>

      {/* Setup */}
      <FormSection title="Checklist setup">
        <Text style={sharedStyles.label}>Mission</Text>
        <SegmentedChoice
          value={missionId}
          onChange={(id) => {
            setMissionId(id);
            setSelectedMissionId(id);
            const nextFlight = flights.find((flight) => flight.missionId === id)?.id ?? "";
            setFlightSessionId(nextFlight);
            setSelectedFlightId(nextFlight);
          }}
          options={missions.map((mission) => ({
            label: mission.code,
            value: mission.id,
          }))}
        />
        <Text style={sharedStyles.label}>Flight session</Text>
        <SegmentedChoice
          value={flightSessionId}
          onChange={(fId) => {
            setFlightSessionId(fId);
            setSelectedFlightId(fId);
          }}
          options={(flightOptions.length ? flightOptions : flights).map(
            (flight) => ({ label: flight.code, value: flight.id })
          )}
        />
        <Text style={sharedStyles.label}>Checklist type</Text>
        <SegmentedChoice
          value={type}
          onChange={(newType) => {
            setType(newType);
            setSelectedChecklistType(newType);
            setLastSavedType(null);
          }}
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

        {/* Post-save Stage Progression Guidance */}
        {lastSavedType === "pre-flight" && overallStatus !== "failed" && (
          <View
            style={{
              backgroundColor: colors.greenSoft,
              borderRadius: radius.md,
              padding: spacing.md,
              borderWidth: 1,
              borderColor: getMatchingBorder(colors.greenSoft),
              gap: spacing.xs,
              marginTop: spacing.xs,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
              <Ionicons name="checkmark-circle" size={18} color={colors.green} />
              <Text style={{ fontWeight: "700", color: colors.green, fontSize: 14 }}>
                Cleared for Stage 2: Start Flight
              </Text>
            </View>
            <Text style={{ color: colors.ink, fontSize: 13, lineHeight: 18 }}>
              Pre-flight checks verified. Return to the Missions screen to initiate the active flight session.
            </Text>
            <PrimaryActionButton
              label="Go to Missions (Start Flight)"
              icon="airplane-outline"
              onPress={() => {
                setSelectedMissionId(missionId);
                setSelectedFlightId(flightSessionId);
                router.push("/missions");
              }}
            />
          </View>
        )}

        {lastSavedType === "post-flight" && overallStatus !== "failed" && (
          <View
            style={{
              backgroundColor: colors.greenSoft,
              borderRadius: radius.md,
              padding: spacing.md,
              borderWidth: 1,
              borderColor: getMatchingBorder(colors.greenSoft),
              gap: spacing.xs,
              marginTop: spacing.xs,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
              <Ionicons name="checkmark-circle" size={18} color={colors.green} />
              <Text style={{ fontWeight: "700", color: colors.green, fontSize: 14 }}>
                Cleared for Stage 4 & 5: Complete & Upload
              </Text>
            </View>
            <Text style={{ color: colors.ink, fontSize: 13, lineHeight: 18 }}>
              Post-flight checklist verified. You can now mark the flight as completed or upload recorded drone files.
            </Text>
            <View style={{ flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" }}>
              <PrimaryActionButton
                label="Go to Missions (Complete)"
                variant="secondary"
                icon="airplane-outline"
                onPress={() => {
                  setSelectedMissionId(missionId);
                  setSelectedFlightId(flightSessionId);
                  router.push("/missions");
                }}
              />
              <PrimaryActionButton
                label="Proceed to Upload Files"
                icon="cloud-upload-outline"
                onPress={() => {
                  setSelectedMissionId(missionId);
                  setSelectedFlightId(flightSessionId);
                  router.push("/uploads");
                }}
              />
            </View>
          </View>
        )}
      </FormSection>
    </AppShell>
  );
}
