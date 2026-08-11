import { Ionicons } from "@expo/vector-icons";
import { Alert, Image, Text, useWindowDimensions, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { MissionCard } from "../../components/MissionCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { canCompleteFlight } from "../../services/domainPolicies";
import { colors, sharedStyles, spacing } from "../../theme/theme";
import type { FlightStatus } from "../../types/domain";

export default function MissionsScreen() {
  const { width } = useWindowDimensions();
  const {
    missions,
    availableMissions,
    flights,
    loading,
    downloadingMissionId,
    error,
    selectedMissionId,
    setSelectedMissionId,
    downloadMission,
    removeMission,
    updateFlight,
  } = useFieldApp();
  const downloadedIds = new Set(missions.map((mission) => mission.id));
  const allMissions = [
    ...missions,
    ...availableMissions.filter((mission) => !downloadedIds.has(mission.id)),
  ];
  const selected =
    allMissions.find((mission) => mission.id === selectedMissionId) ?? allMissions[0];
  const selectedFlights = flights.filter(
    (flight) => flight.missionId === selected?.id
  );

  const setFlightStatus = (id: string, status: FlightStatus) => {
    void updateFlight(id, {
      status,
      startedAt:
        status === "in_progress" ? new Date().toISOString() : undefined,
      endedAt:
        status === "completed" || status === "cancelled" || status === "failed"
          ? new Date().toISOString()
          : undefined,
    }).catch(() => undefined);
  };

  const confirmRemove = (id: string, code: string) => {
    Alert.alert(
      "Remove offline mission?",
      `${code} will no longer be available without a connection. Pending field work must be synchronized first.`,
      [
        { style: "cancel", text: "Keep download" },
        { onPress: () => void removeMission(id), style: "destructive", text: "Remove download" },
      ],
    );
  };

  const confirmFlightState = (id: string, code: string, status: "cancelled" | "failed") => {
    Alert.alert(
      status === "failed" ? "Mark flight as failed?" : "Cancel this flight?",
      `${code} will be saved locally as ${status} and queued for synchronization.`,
      [
        { style: "cancel", text: "Go back" },
        {
          onPress: () => setFlightStatus(id, status),
          style: "destructive",
          text: status === "failed" ? "Mark failed" : "Cancel flight",
        },
      ],
    );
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
          {loading ? <Text style={{ color: colors.muted }}>Loading assigned missions…</Text> : null}
          {error ? <Text style={{ color: colors.red }}>{error}</Text> : null}
          {!loading && !allMissions.length ? (
            <EmptyState
              icon="navigate-outline"
              message="Approved missions assigned to this account will appear here when you are online."
              title="No assigned missions"
            />
          ) : null}
          {allMissions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              selected={mission.id === selected?.id}
              onPress={() => setSelectedMissionId(mission.id)}
            />
          ))}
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
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
                  {!downloadedIds.has(selected.id) ? (
                    <PrimaryActionButton
                      label="Download for Offline Use"
                      icon="download-outline"
                      loading={downloadingMissionId === selected.id}
                      onPress={() => void downloadMission(selected.id)}
                    />
                  ) : (
                    <>
                      {selected.updateAvailable ? (
                        <PrimaryActionButton
                          label="Update Download"
                          icon="refresh-outline"
                          loading={downloadingMissionId === selected.id}
                          onPress={() => void downloadMission(selected.id)}
                        />
                      ) : null}
                      <PrimaryActionButton
                        label="Remove Download"
                        variant="secondary"
                        icon="trash-outline"
                        onPress={() => confirmRemove(selected.id, selected.code)}
                      />
                    </>
                  )}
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
                        <Text style={{ color: colors.muted, fontSize: 13 }}>{flight.objective}</Text>
                        <Text style={{ color: colors.subtle, fontSize: 12 }}>
                          Approval: {flight.reviewStatus.replaceAll("_", " ")} · revision {flight.revision}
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

                    {/* Actions */}
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        gap: spacing.xs,
                      }}
                    >
                      {flight.status === "downloaded" ? <Text style={{ color: colors.primary, alignSelf: "center" }}>A passed preflight checklist starts this flight automatically.</Text> : null}
                      <PrimaryActionButton
                        label="Complete"
                        variant="secondary"
                        icon="checkmark-outline"
                        disabled={!canCompleteFlight(flight)}
                        onPress={() =>
                          setFlightStatus(flight.id, "completed")
                        }
                      />
                      <PrimaryActionButton
                        label="Cancel"
                        variant="secondary"
                        icon="stop-outline"
                        disabled={!["downloaded", "in_progress"].includes(flight.status)}
                        onPress={() =>
                          confirmFlightState(flight.id, flight.code, "cancelled")
                        }
                      />
                      <PrimaryActionButton
                        label="Fail"
                        variant="danger"
                        icon="close-outline"
                        disabled={!["downloaded", "in_progress"].includes(flight.status)}
                        onPress={() =>
                          confirmFlightState(flight.id, flight.code, "failed")
                        }
                      />
                    </View>
                  </View>
                );
              })}
              {!selectedFlights.length ? (
                <Text style={{ color: colors.muted }}>
                  {downloadedIds.has(selected.id) ? "No flight sessions are assigned." : "Download this mission to access flight sessions offline."}
                </Text>
              ) : null}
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
