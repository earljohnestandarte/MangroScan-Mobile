import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { MetricCard } from "../../components/MetricCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";

export default function SyncScreen() {
  const { online, outbox, settings, syncNow, retryFailed, error } = useFieldApp();
  const pending = outbox.filter((item) => item.syncStatus === "pending").length;
  const failed = outbox.filter((item) => item.syncStatus === "failed").length;
  const conflicts = outbox.filter((item) => item.syncStatus === "conflict").length;

  return (
    <AppShell>
      <ScreenHeader title="Sync Center" subtitle="A serialized, idempotent outbox for field records and resumable media." />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <MetricCard label="Connection" value={online ? "Online" : "Offline"} hint="Offline work remains queued" icon={online ? "wifi" : "wifi-outline"} accentColor={online ? colors.green : colors.amber} />
        <MetricCard label="Pending" value={pending} hint="Waiting to sync" icon="time-outline" accentColor={colors.blue} />
        <MetricCard label="Failed" value={failed} hint="Safe to retry" icon="alert-circle-outline" accentColor={colors.red} />
        <MetricCard label="Conflicts" value={conflicts} hint="Server record changed" icon="git-compare-outline" accentColor={colors.purple} />
      </View>
      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Text style={sharedStyles.sectionTitle}>Sync actions</Text>
        <Text style={{ color: colors.muted }}>Last synchronized: {settings.lastSyncAt ?? "Never"}</Text>
        {error || settings.lastSyncError ? <Text style={{ color: colors.red }}>{error || settings.lastSyncError}</Text> : null}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
          <PrimaryActionButton
            icon="sync-outline"
            label={settings.syncInProgress ? "Syncing…" : "Sync Now"}
            loading={settings.syncInProgress}
            onPress={() => void syncNow()}
          />
          <PrimaryActionButton label="Retry Failed" variant="secondary" icon="refresh-outline" onPress={() => void retryFailed()} />
        </View>
      </View>
      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Text style={sharedStyles.sectionTitle}>Outbox queue</Text>
        {!outbox.length ? <Text style={{ color: colors.muted }}>The outbox is empty.</Text> : null}
        {outbox.map((item, index) => (
          <View key={item.id} style={{ gap: spacing.xs, borderTopWidth: index ? 1 : 0, borderTopColor: colors.lineLight, paddingTop: index ? spacing.sm : 0 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.ink, fontWeight: "600" }}>{item.entityType.replaceAll("_", " ")} · {item.operation}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>Retries: {item.retryCount} · {item.updatedAt}</Text>
              </View>
              <StatusBadge status={item.syncStatus} />
            </View>
            {item.lastError ? <Text style={{ color: item.syncStatus === "conflict" ? colors.purple : colors.red }}>{item.lastError}</Text> : null}
          </View>
        ))}
      </View>
    </AppShell>
  );
}
