import { Ionicons } from "@expo/vector-icons";
import { Text, View, Image, useWindowDimensions } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { LoadingState } from "../../components/LoadingState";
import { MissionCard } from "../../components/MissionCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, spacing, statusPalette } from "../../theme/theme";
import type { FlightStatus } from "../../types/domain";

export default function MissionsScreen() {
  const { width } = useWindowDimensions();
  const {
    missions,
    missionsLoading,
    missionsError,
    flights,
    selectedMissionId,
    setSelectedMissionId,
    updateFlight,
  } = useFieldApp();
  const selected =
    missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const selectedFlights = flights.filter(
    (flight) => flight.missionId === selected?.id
  );

  const setFlightStatus = (id: string, status: FlightStatus) => {
    updateFlight(id, {
      status,
      startedAt:
        status === "flying" ? new Date().toLocaleString() : undefined,
      endedAt:
        status === "completed" || status === "aborted" || status === "failed"
          ? new Date().toLocaleString()
          : undefined,
    });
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
            missions.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                selected={mission.id === selected?.id}
                onPress={() => setSelectedMissionId(mission.id)}
              />
            ))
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

                    {/* Actions */}
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        gap: spacing.xs,
                      }}
                    >
                      <PrimaryActionButton
                        label="Start"
                        icon="play-outline"
                        onPress={() => setFlightStatus(flight.id, "flying")}
                      />
                      <PrimaryActionButton
                        label="Complete"
                        variant="secondary"
                        icon="checkmark-outline"
                        onPress={() =>
                          setFlightStatus(flight.id, "completed")
                        }
                      />
                      <PrimaryActionButton
                        label="Abort"
                        variant="secondary"
                        icon="stop-outline"
                        onPress={() =>
                          setFlightStatus(flight.id, "aborted")
                        }
                      />
                      <PrimaryActionButton
                        label="Fail"
                        variant="danger"
                        icon="close-outline"
                        onPress={() =>
                          setFlightStatus(flight.id, "failed")
                        }
                      />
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
