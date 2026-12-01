import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, View, Image, useWindowDimensions } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { FlightLifecycleIndicator } from "../../components/FlightLifecycleIndicator";
import { LoadingState } from "../../components/LoadingState";
import { MissionCard } from "../../components/MissionCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { getFlightLifecycle } from "../../src/utils/flightLifecycle";
import { useFieldApp } from "../../state/FieldAppContext";
import { useToast } from "../../state/ToastContext";
import { colors, radius, sharedStyles, spacing, statusPalette } from "../../theme/theme";

export default function MissionsScreen() {
  const { width } = useWindowDimensions();
  const toast = useToast();
  const {
    missions,
    missionsLoading,
    missionsError,
    flights,
    checklists,
    selectedMissionId,
    setSelectedMissionId,
    setSelectedFlightId,
    setSelectedChecklistType,
    startFlight,
    completeFlight,
    failFlight,
  } = useFieldApp();
  const selected =
    missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const selectedFlights = flights.filter(
    (flight) => flight.missionId === selected?.id
  );

  const handleAbortOrFail = (id: string, status: "aborted" | "failed") => {
    const reason = status === "aborted" ? "Aborted by pilot from the mobile app." : "Marked failed by pilot from the mobile app.";
    failFlight(id, status, reason).catch(() => undefined);
  };

  return (
    <AppShell>
      <ScreenHeader
        title="Missions"
        subtitle="Downloaded mission packets with site details, aircraft, flight sessions, and checklist status."
      />

      <View
        style={{
          flexDirection: width >= 900 ? "row" : "column",
          gap: spacing.lg,
        }}
      >
        {/* Mission list */}
        <View style={{ flex: 0.9, gap: spacing.sm }}>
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
                  selected={mission.id === selected?.id}
                  stageBadge={stageBadge}
                  onPress={() => {
                    setSelectedMissionId(mission.id);
                    if (missionFlights[0]) {
                      setSelectedFlightId(missionFlights[0].id);
                    }
                  }}
                />
              );
            })
          )}
        </View>

        {/* Mission detail */}
        {selected ? (
          <View style={{ flex: 1.25, gap: spacing.md }}>
            {/* Detail card with Cover Satellite Image */}
            <View style={[sharedStyles.cardElevated, { padding: 0, overflow: "hidden", gap: 0 }]}>
              {/* Cover satellite image */}
              <Image 
                source={require("../../assets/images/mangrove-aerial.png")} 
                style={{ height: 150, width: "100%" }}
                resizeMode="cover"
              />
              
              {/* Inner detail wrapper */}
              <View style={{ padding: spacing.lg, gap: spacing.md }}>
                {/* Header */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: spacing.sm,
                  }}
                >
                  <View style={{ flex: 1, gap: spacing.xxs }}>
                    <Text
                      style={{
                        color: colors.muted,
                        fontSize: 12,
                        fontWeight: "600",
                        letterSpacing: 0.4,
                      }}
                    >
                      {selected.code}
                    </Text>
                    <Text
                      style={{
                        color: colors.ink,
                        fontSize: 22,
                        fontWeight: "700",
                        letterSpacing: -0.4,
                      }}
                    >
                      {selected.title}
                    </Text>
                    <Text
                      style={{
                        color: colors.muted,
                        lineHeight: 20,
                        fontSize: 14,
                        marginTop: spacing.xxs,
                      }}
                    >
                      {selected.objective}
                    </Text>
                  </View>
                  <StatusBadge status={selected.status} />
                </View>

                {/* Divider */}
                <View style={sharedStyles.divider} />

                {/* Info grid */}
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: spacing.md,
                  }}
                >
                  <InfoField
                    icon="location-outline"
                    label="Site"
                    value={`${selected.siteName} · ${selected.siteCode}`}
                  />
                  <InfoField
                    icon="map-outline"
                    label="Location"
                    value={`${selected.siteLocation}`}
                  />
                  <InfoField
                    icon="navigate-outline"
                    label="Coordinates"
                    value={selected.centerCoordinates}
                  />
                  <InfoField
                    icon="calendar-outline"
                    label="Schedule"
                    value={`${selected.plannedStart} → ${selected.plannedEnd}`}
                  />
                  <InfoField
                    icon="airplane-outline"
                    label="Drone"
                    value={selected.assignedDrone}
                  />
                  <InfoField
                    icon="hardware-chip-outline"
                    label="Sensors"
                    value={selected.assignedSensors.join(", ")}
                  />
                  <InfoField
                    icon="people-outline"
                    label="Team"
                    value={`${selected.assignedPilot} / ${selected.assignedValidator}`}
                  />
                  <InfoField
                    icon="resize-outline"
                    label="Coverage"
                    value={`${selected.coverageCompleted}/${selected.coverageTarget} hectares`}
                  />
                </View>
              </View>
            </View>

            {/* Flight sessions */}
            <View style={[sharedStyles.card, { gap: spacing.sm }]}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.xs,
                }}
              >
                <Ionicons
                  name="airplane-outline"
                  size={18}
                  color={colors.ink}
                />
                <Text style={sharedStyles.sectionTitle}>Flight sessions</Text>
              </View>

              {selectedFlights.map((flight, index) => {
                const flightStatusColor =
                  statusPalette[flight.status]?.fg ?? colors.gray;
                const lifecycle = getFlightLifecycle(flight, checklists);

                return (
                  <View
                    key={flight.id}
                    style={{
                      borderTopWidth: index > 0 ? 1 : 0,
                      borderTopColor: colors.lineLight,
                      paddingTop: index > 0 ? spacing.sm : 0,
                      gap: spacing.sm,
                    }}
                  >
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
                            color: colors.ink,
                            fontWeight: "600",
                            fontSize: 15,
                          }}
                        >
                          {flight.code}
                        </Text>
                        <Text style={{ color: colors.muted, fontSize: 13 }}>
                          {flight.drone} · {flight.plannedAltitude}m AGL
                        </Text>
                      </View>
                      <StatusBadge status={flight.status} />
                    </View>

                    {/* Environment log */}
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: spacing.xxs,
                      }}
                    >
                      <Ionicons
                        name="cloudy-outline"
                        size={14}
                        color={colors.subtle}
                      />
                      <Text style={{ color: colors.subtle, fontSize: 13 }}>
                        {flight.environmentLog}
                      </Text>
                    </View>

                    {/* 5-Stage Flight Lifecycle Indicator */}
                    <FlightLifecycleIndicator lifecycle={lifecycle} />

                    {/* Actions strictly guarded by 5-stage lifecycle */}
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        gap: spacing.xs,
                      }}
                    >
                      {lifecycle.stage === 1 && (
                        <>
                          <PrimaryActionButton
                            label="1. Complete Pre-Flight Checklist"
                            icon="checkbox-outline"
                            onPress={() => {
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              setSelectedChecklistType("pre-flight");
                              toast.showInfo("Complete the pre-flight checklist before takeoff.");
                              router.push("/checklists");
                            }}
                          />
                          <PrimaryActionButton
                            label="Start Flight"
                            variant="secondary"
                            icon="lock-closed"
                            onPress={() => {
                              toast.showWarning("In order to start this mission, you must complete the pre-flight checklist.");
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              setSelectedChecklistType("pre-flight");
                              router.push("/checklists");
                            }}
                          />
                        </>
                      )}

                      {lifecycle.stage === 2 && (
                        <>
                          <PrimaryActionButton
                            label="2. Start Flight"
                            icon="play-outline"
                            onPress={() => {
                              startFlight(flight.id).catch(() => undefined);
                            }}
                          />
                          <PrimaryActionButton
                            label="Review Pre-Flight"
                            variant="secondary"
                            icon="checkbox-outline"
                            onPress={() => {
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              setSelectedChecklistType("pre-flight");
                              router.push("/checklists");
                            }}
                          />
                        </>
                      )}

                      {lifecycle.stage === 3 && (
                        <>
                          <PrimaryActionButton
                            label="3. Complete Post-Flight Checklist"
                            icon="checkbox-outline"
                            onPress={() => {
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              setSelectedChecklistType("post-flight");
                              toast.showInfo("Perform post-flight checklist to unlock completion and uploads.");
                              router.push("/checklists");
                            }}
                          />
                          <PrimaryActionButton
                            label="Complete Flight"
                            variant="secondary"
                            icon="lock-closed"
                            onPress={() => {
                              toast.showWarning("In order to complete this flight, you must complete the post-flight checklist first.");
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              setSelectedChecklistType("post-flight");
                              router.push("/checklists");
                            }}
                          />
                          <PrimaryActionButton
                            label="Abort"
                            variant="secondary"
                            icon="stop-outline"
                            onPress={() => handleAbortOrFail(flight.id, "aborted")}
                          />
                          <PrimaryActionButton
                            label="Fail"
                            variant="danger"
                            icon="close-outline"
                            onPress={() => handleAbortOrFail(flight.id, "failed")}
                          />
                        </>
                      )}

                      {lifecycle.stage === 4 && (
                        <>
                          <PrimaryActionButton
                            label="4. Complete Flight"
                            icon="checkmark-outline"
                            onPress={() => {
                              completeFlight(flight.id).catch(() => undefined);
                            }}
                          />
                          <PrimaryActionButton
                            label="Review Post-Flight"
                            variant="secondary"
                            icon="checkbox-outline"
                            onPress={() => {
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              setSelectedChecklistType("post-flight");
                              router.push("/checklists");
                            }}
                          />
                        </>
                      )}

                      {lifecycle.stage === 5 && (
                        <>
                          <PrimaryActionButton
                            label="5. Upload Recorded Files"
                            icon="cloud-upload-outline"
                            onPress={() => {
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              router.push("/uploads");
                            }}
                          />
                          <PrimaryActionButton
                            label="View Checklists"
                            variant="secondary"
                            icon="checkbox-outline"
                            onPress={() => {
                              setSelectedMissionId(selected.id);
                              setSelectedFlightId(flight.id);
                              router.push("/checklists");
                            }}
                          />
                        </>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}
      </View>
    </AppShell>
  );
}

function InfoField({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={{ minWidth: 160, flex: 1, gap: spacing.xxs }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xxs }}>
        <Ionicons name={icon} size={12} color={colors.muted} />
        <Text style={sharedStyles.label}>{label}</Text>
      </View>
      <Text style={sharedStyles.value}>{value}</Text>
    </View>
  );
}
