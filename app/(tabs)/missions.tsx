import { Text, View, useWindowDimensions } from "react-native";
import { AppShell } from "../../components/AppShell";
import { MissionCard } from "../../components/MissionCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";
import type { FlightStatus } from "../../types/domain";

export default function MissionsScreen() {
  const { width } = useWindowDimensions();
  const { missions, flights, selectedMissionId, setSelectedMissionId, updateFlight } = useFieldApp();
  const selected = missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const selectedFlights = flights.filter((flight) => flight.missionId === selected?.id);

  const setFlightStatus = (id: string, status: FlightStatus) => {
    updateFlight(id, {
      status,
      startedAt: status === "flying" ? new Date().toLocaleString() : undefined,
      endedAt: status === "completed" || status === "aborted" || status === "failed" ? new Date().toLocaleString() : undefined
    });
  };

  return (
    <AppShell>
      <ScreenHeader
        title="Missions"
        subtitle="Downloaded mission packets stay available offline with site details, assigned aircraft, flight sessions, checklist status, upload status, and notes."
      />

      <View style={{ flexDirection: width >= 900 ? "row" : "column", gap: spacing.lg }}>
        <View style={{ flex: 0.9, gap: spacing.md }}>
          {missions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} selected={mission.id === selected?.id} onPress={() => setSelectedMissionId(mission.id)} />
          ))}
        </View>

        {selected ? (
          <View style={{ flex: 1.25, gap: spacing.md }}>
            <View style={[sharedStyles.card, { gap: spacing.md }]}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.muted, fontWeight: "800" }}>{selected.code}</Text>
                  <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>{selected.title}</Text>
                  <Text style={{ color: colors.muted, lineHeight: 21 }}>{selected.objective}</Text>
                </View>
                <StatusBadge status={selected.status} />
              </View>

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
                <Info label="Site" value={`${selected.siteName} · ${selected.siteCode}`} />
                <Info label="Location" value={`${selected.siteLocation} · ${selected.centerCoordinates}`} />
                <Info label="Schedule" value={`${selected.plannedStart} → ${selected.plannedEnd}`} />
                <Info label="Drone" value={selected.assignedDrone} />
                <Info label="Sensors" value={selected.assignedSensors.join(", ")} />
                <Info label="Team" value={`${selected.assignedPilot} / ${selected.assignedValidator}`} />
                <Info label="Coverage" value={`${selected.coverageCompleted}/${selected.coverageTarget} hectares`} />
              </View>
            </View>

            <View style={[sharedStyles.card, { gap: spacing.md }]}>
              <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>Flight sessions</Text>
              {selectedFlights.map((flight) => (
                <View key={flight.id} style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.md, gap: spacing.sm }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.ink, fontWeight: "900", fontSize: 16 }}>{flight.code}</Text>
                      <Text style={{ color: colors.muted }}>{flight.drone} · {flight.plannedAltitude}m AGL</Text>
                    </View>
                    <StatusBadge status={flight.status} />
                  </View>
                  <Text style={{ color: colors.muted }}>{flight.environmentLog}</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
                    <PrimaryActionButton label="Start" onPress={() => setFlightStatus(flight.id, "flying")} />
                    <PrimaryActionButton label="Complete" variant="secondary" onPress={() => setFlightStatus(flight.id, "completed")} />
                    <PrimaryActionButton label="Abort" variant="secondary" onPress={() => setFlightStatus(flight.id, "aborted")} />
                    <PrimaryActionButton label="Fail" variant="danger" onPress={() => setFlightStatus(flight.id, "failed")} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ minWidth: 180, flex: 1 }}>
      <Text style={sharedStyles.label}>{label}</Text>
      <Text style={sharedStyles.value}>{value}</Text>
    </View>
  );
}
