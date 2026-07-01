import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { MetricCard } from "../../components/MetricCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";

export default function SyncScreen() {
  const { online, outbox, uploads, checklists, flights, validations, settings, syncNow, retryFailed } = useFieldApp();
  const pending = outbox.filter((item) => item.syncStatus === "pending_sync").length;
  const failed = outbox.filter((item) => item.syncStatus === "failed").length;
  const conflicts = outbox.filter((item) => item.syncStatus === "conflict").length;

  return (
    <AppShell>
      <ScreenHeader title="Sync Center" subtitle="Outbox pattern for offline field records: checklists, flight updates, upload metadata, file uploads, and validation records." />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
        <MetricCard label="Connection" value={online ? "Online" : "Offline"} hint="Core field actions still work without internet" />
        <MetricCard label="Pending" value={pending} hint="Waiting for manual or automatic sync" />
        <MetricCard label="Failed" value={failed} hint="Can be retried without losing local records" />
        <MetricCard label="Conflicts" value={conflicts} hint="Needs review before server update" />
      </View>

      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>Sync actions</Text>
        <Text style={{ color: colors.muted }}>Last sync: {settings.lastSyncAt ?? "Never"}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          <PrimaryActionButton label="Sync Now" onPress={syncNow} />
          <PrimaryActionButton label="Retry Failed" variant="secondary" onPress={retryFailed} />
        </View>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
        <MetricCard label="Queued uploads" value={uploads.filter((item) => item.syncStatus !== "synced").length} hint="Recorded drone files and metadata" />
        <MetricCard label="Checklist records" value={checklists.filter((item) => item.syncStatus !== "synced").length} hint="Pre/post-flight records" />
        <MetricCard label="Flight updates" value={flights.filter((item) => item.syncStatus !== "synced").length} hint="Sortie status and notes" />
        <MetricCard label="Validation drafts" value={validations.filter((item) => item.syncStatus !== "synced").length} hint="Ground-truth observations" />
      </View>

      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>Outbox queue</Text>
        {outbox.map((item) => (
          <View key={item.localId} style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.md, gap: spacing.sm }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.ink, fontWeight: "900" }}>{item.entityType.replaceAll("_", " ")} · {item.operationType}</Text>
                <Text style={{ color: colors.muted }}>{item.updatedAt} · retry {item.retryCount}</Text>
              </View>
              <StatusBadge status={item.syncStatus} />
            </View>
            {item.errorMessage ? <Text style={{ color: colors.red, fontWeight: "700" }}>{item.errorMessage}</Text> : null}
            {item.syncStatus === "conflict" ? <Text style={{ color: colors.purple, fontWeight: "800" }}>Conflict resolution placeholder: compare server and local field changes.</Text> : null}
          </View>
        ))}
      </View>
    </AppShell>
  );
}
