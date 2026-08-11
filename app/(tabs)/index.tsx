import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Pressable, Text, useWindowDimensions, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { ConnectionIndicator } from "../../components/ConnectionIndicator";
import { EmptyState } from "../../components/EmptyState";
import { MetricCard } from "../../components/MetricCard";
import { MissionCard } from "../../components/MissionCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { selectAvailableOnline } from "../../services/dashboardPolicy";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, shadows, spacing } from "../../theme/theme";
import type { Mission } from "../../types/domain";

function friendlyDate(value?: string): string {
  if (!value) return "Schedule not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function syncLabel(value?: string): string {
  if (!value) return "Not synchronized yet";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
}

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const {
    availableMissions,
    checklists,
    downloadingMissionId,
    flights,
    loading,
    missions,
    online,
    outbox,
    selectedMissionId,
    setSelectedMissionId,
    settings,
    syncNow,
    downloadMission,
    uploads,
  } = useFieldApp();

  const activeMission =
    missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const pendingChecklists = checklists.filter((item) => item.syncStatus !== "synced").length;
  const failedUploads = uploads.filter((item) => item.syncStatus === "failed").length;
  const pendingSync = outbox.filter((item) => item.syncStatus !== "synced").length;
  const pendingUploads = uploads.filter((item) => item.syncStatus !== "synced").length;
  const todaysFlights = flights.filter((flight) =>
    ["available_for_download", "downloaded", "in_progress"].includes(flight.status)
  );
  const availableOnline = selectAvailableOnline(availableMissions);

  if (!missions.length) {
    return (
      <AppShell>
        <ScreenHeader
          title="MangroScan Field"
          subtitle="Your offline-ready workspace for approved mangrove survey missions."
        />
        {loading ? <DashboardSkeleton /> : (
          <EmptyState
            footer={<ConnectionIndicator />}
            icon="cloud-download-outline"
            message="Download an approved mission before heading into the field. Mission plans appear here only after assignment and approval."
            primaryAction={{
              icon: "navigate-outline",
              label: "Browse missions",
              onPress: () => router.push("/missions"),
            }}
            secondaryAction={{
              icon: "sync-outline",
              label: settings.syncInProgress ? "Syncing…" : "Sync now",
              loading: settings.syncInProgress,
              onPress: () => void syncNow(),
            }}
            title="No missions downloaded"
          />
        )}

        <View style={{ gap: spacing.sm }}>
          <View style={styles.sectionHeading}>
            <View style={{ flex: 1 }}>
              <Text style={sharedStyles.sectionTitle}>Available online</Text>
              <Text style={styles.sectionDescription}>
                Approved missions assigned to your field account.
              </Text>
            </View>
            {availableMissions.length > 3 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/missions")}
                style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", opacity: pressed ? 0.65 : 1 })}
              >
                <Text style={styles.textLink}>View all</Text>
              </Pressable>
            ) : null}
          </View>

          {!online ? (
            <View style={styles.offlineCallout}>
              <Ionicons color={colors.warning} name="cloud-offline-outline" size={21} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.calloutTitle}>Connect to check assignments</Text>
                <Text style={styles.calloutText}>Previously downloaded missions remain available offline.</Text>
              </View>
            </View>
          ) : availableOnline.length ? (
            availableOnline.map((mission) => (
              <AvailableMissionCard
                downloading={downloadingMissionId === mission.id}
                key={mission.id}
                mission={mission}
                onDownload={() => void downloadMission(mission.id)}
                onOpen={() => {
                  setSelectedMissionId(mission.id);
                  router.push("/missions");
                }}
              />
            ))
          ) : (
            <View style={styles.compactEmpty}>
              <Ionicons color={colors.muted} name="checkmark-done-circle-outline" size={24} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.calloutTitle}>No approved missions available</Text>
                <Text style={styles.calloutText}>
                  New assignments will appear after mission and flight approval.
                </Text>
              </View>
            </View>
          )}
        </View>
      </AppShell>
    );
  }

  const activeProgress = activeMission?.coverageTarget
    ? Math.min(activeMission.coverageCompleted / activeMission.coverageTarget, 1)
    : 0;
  const activeFlight = flights.find((flight) => flight.status === "in_progress");

  return (
    <AppShell>
      <ScreenHeader
        title="MangroScan Field"
        subtitle="Operational status for downloaded missions, flights, media, and synchronization."
      />

      <View style={styles.statusStrip}>
        <ConnectionIndicator />
        <Text style={styles.lastSync}>Last successful sync: {syncLabel(settings.lastSyncAt)}</Text>
        {activeFlight ? <StatusBadge status="in_progress" /> : null}
      </View>

      <View style={styles.metricRow}>
        <MetricCard
          accentColor={colors.teal}
          hint={activeFlight ? `${activeFlight.code} is active` : "Planned or active flights"}
          icon="airplane-outline"
          label="Field sorties"
          value={todaysFlights.length}
        />
        <MetricCard
          accentColor={colors.amber}
          hint="Saved locally, waiting sync"
          icon="checkbox-outline"
          label="Pending checklists"
          value={pendingChecklists}
        />
        <MetricCard
          accentColor={failedUploads ? colors.red : colors.blue}
          hint={failedUploads ? `${failedUploads} failed — action needed` : "Queued or uploading"}
          icon="cloud-upload-outline"
          label="Pending uploads"
          value={pendingUploads}
        />
        <MetricCard
          accentColor={colors.purple}
          hint="All queued field records"
          icon="file-tray-stacked-outline"
          label="Pending sync"
          value={pendingSync}
        />
      </View>

      <View style={{ flexDirection: width >= 900 ? "row" : "column", gap: spacing.lg }}>
        <View style={{ flex: 1, gap: spacing.md }}>
          <Text style={sharedStyles.sectionTitle}>Current mission</Text>
          {activeMission ? (
            <Pressable
              accessibilityLabel={`Open mission ${activeMission.code}`}
              accessibilityRole="button"
              onPress={() => router.push("/missions")}
              style={({ pressed }) => ({
                backgroundColor: colors.surface,
                borderColor: colors.lineLight,
                borderRadius: radius.lg,
                borderWidth: 1,
                opacity: pressed ? 0.94 : 1,
                overflow: "hidden",
                ...shadows.lg,
              })}
            >
              <Image
                resizeMode="cover"
                source={require("../../assets/images/mangrove-aerial.png")}
                style={{ height: 140, width: "100%" }}
              />
              <View style={{ gap: spacing.sm, padding: spacing.md }}>
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.missionCode}>{activeMission.code}</Text>
                    <Text style={styles.missionTitle}>{activeMission.title}</Text>
                    <Text style={styles.secondaryText}>{activeMission.siteName}</Text>
                  </View>
                  <StatusBadge status={activeMission.status} />
                </View>
                <View style={{ gap: spacing.xxs }}>
                  <View style={styles.progressLabels}>
                    <Text style={styles.progressText}>
                      {activeMission.coverageCompleted}/{activeMission.coverageTarget} ha
                    </Text>
                    <Text style={styles.progressText}>{Math.round(activeProgress * 100)}%</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressValue, { width: `${Math.round(activeProgress * 100)}%` }]} />
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <Text style={styles.secondaryText}>{activeMission.assignedDrone}</Text>
                  {activeMission.updateAvailable ? <StatusBadge status="update_available" /> : <StatusBadge status={activeMission.syncStatus} />}
                </View>
              </View>
            </Pressable>
          ) : null}

          <View style={[sharedStyles.card, { gap: spacing.md }]}>
            <View style={styles.iconHeading}>
              <Ionicons color={colors.ink} name="flash-outline" size={18} />
              <Text style={sharedStyles.sectionTitle}>Quick field actions</Text>
            </View>
            <View style={styles.actionRow}>
              <PrimaryActionButton
                icon="checkbox-outline"
                label="Start checklist"
                onPress={() => router.push("/checklists")}
              />
              <PrimaryActionButton
                icon="cloud-upload-outline"
                label="Import data"
                onPress={() => router.push("/uploads")}
                variant="secondary"
              />
              <PrimaryActionButton
                icon="sync-outline"
                label={settings.syncInProgress ? "Syncing…" : "Sync now"}
                loading={settings.syncInProgress}
                onPress={() => void syncNow()}
                variant="secondary"
              />
            </View>
          </View>
        </View>

        <View style={{ flex: 1, gap: spacing.md }}>
          <View style={styles.sectionHeading}>
            <View>
              <Text style={sharedStyles.sectionTitle}>Downloaded missions</Text>
              <Text style={styles.sectionDescription}>{missions.length} available offline</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/missions")}
              style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", opacity: pressed ? 0.65 : 1 })}
            >
              <Text style={styles.textLink}>Manage</Text>
            </Pressable>
          </View>
          {missions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              onPress={() => setSelectedMissionId(mission.id)}
              selected={mission.id === selectedMissionId}
            />
          ))}
        </View>
      </View>

      <View style={[sharedStyles.card, { gap: spacing.sm }]}>
        <View style={styles.iconHeading}>
          <Ionicons color={colors.ink} name="time-outline" size={18} />
          <Text style={sharedStyles.sectionTitle}>Recent field queue</Text>
        </View>
        {!outbox.length ? (
          <View style={styles.queueEmpty}>
            <Ionicons color={colors.success} name="checkmark-circle-outline" size={20} />
            <Text style={styles.calloutText}>No field records are waiting to synchronize.</Text>
          </View>
        ) : outbox.slice(0, 4).map((item, index) => (
          <View key={item.id} style={[styles.queueRow, index > 0 ? styles.queueDivider : null]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.queueTitle}>
                {item.entityType.replaceAll("_", " ").replace(/^./, (character) => character.toUpperCase())}
                {" · "}
                {item.operation}
              </Text>
              <Text style={styles.queueTime}>{syncLabel(item.updatedAt)}</Text>
            </View>
            <StatusBadge status={item.syncStatus} />
          </View>
        ))}
      </View>
    </AppShell>
  );
}

function AvailableMissionCard({
  mission,
  downloading,
  onDownload,
  onOpen,
}: {
  mission: Mission;
  downloading: boolean;
  onDownload: () => void;
  onOpen: () => void;
}) {
  return (
    <View style={styles.availableCard}>
      <Pressable
        accessibilityLabel={`Open ${mission.code}`}
        accessibilityRole="button"
        onPress={onOpen}
        style={({ pressed }) => ({
          flex: 1,
          gap: spacing.xxs,
          minWidth: 180,
          opacity: pressed ? 0.68 : 1,
          paddingVertical: spacing.xxs,
        })}
      >
        <Text style={styles.missionCode}>{mission.code}</Text>
        <Text numberOfLines={1} style={styles.availableTitle}>{mission.siteName}</Text>
        <View style={styles.metadataRow}>
          <Ionicons color={colors.muted} name="calendar-outline" size={14} />
          <Text style={styles.secondaryText}>{friendlyDate(mission.plannedStart)}</Text>
        </View>
        <View style={styles.metadataRow}>
          <Ionicons color={colors.success} name="shield-checkmark-outline" size={14} />
          <Text style={styles.approvedText}>Approved for download</Text>
        </View>
      </Pressable>
      <PrimaryActionButton
        accessibilityLabel={`Download ${mission.code} for offline use`}
        icon="download-outline"
        label={downloading ? "Downloading…" : "Download"}
        loading={downloading}
        onPress={onDownload}
      />
    </View>
  );
}

function DashboardSkeleton() {
  return (
    <View accessibilityLabel="Loading dashboard" accessibilityRole="progressbar" style={styles.skeletonCard}>
      <View style={[styles.skeletonBlock, { height: 52, width: 52, borderRadius: 26 }]} />
      <View style={[styles.skeletonBlock, { height: 18, width: "58%" }]} />
      <View style={[styles.skeletonBlock, { height: 13, width: "84%" }]} />
      <View style={[styles.skeletonBlock, { height: 44, width: "70%", marginTop: spacing.xs }]} />
    </View>
  );
}

const styles = {
  actionRow: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: spacing.xs },
  approvedText: { color: colors.success, fontSize: 12, fontWeight: "600" as const },
  availableCard: {
    alignItems: "center" as const,
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: spacing.md,
    padding: spacing.md,
  },
  availableTitle: { color: colors.ink, fontSize: 16, fontWeight: "700" as const },
  calloutText: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  calloutTitle: { color: colors.ink, fontSize: 14, fontWeight: "700" as const },
  cardFooter: {
    alignItems: "center" as const,
    borderTopColor: colors.lineLight,
    borderTopWidth: 1,
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: spacing.xs,
    justifyContent: "space-between" as const,
    paddingTop: spacing.xs,
  },
  cardHeader: {
    alignItems: "flex-start" as const,
    flexDirection: "row" as const,
    gap: spacing.sm,
    justifyContent: "space-between" as const,
  },
  compactEmpty: {
    alignItems: "center" as const,
    backgroundColor: colors.mutedSurface,
    borderColor: colors.line,
    borderRadius: radius.lg,
    borderStyle: "dashed" as const,
    borderWidth: 1,
    flexDirection: "row" as const,
    gap: spacing.sm,
    padding: spacing.md,
  },
  iconHeading: { alignItems: "center" as const, flexDirection: "row" as const, gap: spacing.xs },
  lastSync: { color: colors.muted, flex: 1, fontSize: 12, textAlign: "right" as const },
  metadataRow: { alignItems: "center" as const, flexDirection: "row" as const, gap: spacing.xxs },
  metricRow: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: spacing.sm },
  missionCode: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700" as const,
    letterSpacing: 0.45,
    textTransform: "uppercase" as const,
  },
  missionTitle: { color: colors.ink, fontSize: 18, fontWeight: "700" as const, letterSpacing: -0.2 },
  offlineCallout: {
    alignItems: "center" as const,
    backgroundColor: colors.amberSoft,
    borderColor: colors.warningBorder,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: "row" as const,
    gap: spacing.sm,
    padding: spacing.md,
  },
  progressLabels: {
    alignItems: "center" as const,
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
  },
  progressText: { color: colors.muted, fontSize: 12, fontWeight: "500" as const },
  progressTrack: {
    backgroundColor: colors.lineLight,
    borderRadius: radius.pill,
    height: 5,
    overflow: "hidden" as const,
  },
  progressValue: { backgroundColor: colors.primary, borderRadius: radius.pill, height: 5 },
  queueDivider: { borderTopColor: colors.lineLight, borderTopWidth: 1, paddingTop: spacing.sm },
  queueEmpty: {
    alignItems: "center" as const,
    backgroundColor: colors.mutedSurface,
    borderRadius: radius.md,
    flexDirection: "row" as const,
    gap: spacing.xs,
    padding: spacing.sm,
  },
  queueRow: {
    alignItems: "center" as const,
    flexDirection: "row" as const,
    gap: spacing.sm,
    justifyContent: "space-between" as const,
  },
  queueTime: { color: colors.subtle, fontSize: 12 },
  queueTitle: { color: colors.ink, fontSize: 14, fontWeight: "600" as const },
  secondaryText: { color: colors.muted, fontSize: 13 },
  sectionDescription: { color: colors.muted, fontSize: 13, marginTop: 3 },
  sectionHeading: {
    alignItems: "center" as const,
    flexDirection: "row" as const,
    gap: spacing.md,
    justifyContent: "space-between" as const,
  },
  skeletonBlock: { backgroundColor: colors.lineLight, borderRadius: radius.sm },
  skeletonCard: {
    alignItems: "center" as const,
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.xl,
  },
  statusStrip: {
    alignItems: "center" as const,
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: spacing.sm,
  },
  textLink: { color: colors.primary, fontSize: 13, fontWeight: "700" as const },
};
