import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";

export default function SettingsScreen() {
  const { user, settings, online, outbox, clearDrafts } = useFieldApp();
  return (
    <AppShell>
      <ScreenHeader title="Field Settings" subtitle="Prototype settings for offline cache, mock/API mode, sync preferences, and current field account." />

      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>{user.fullName}</Text>
        <Text style={{ color: colors.muted }}>{user.role} · {user.organization}</Text>
        <Text style={{ color: colors.muted }}>{user.email}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          <StatusBadge status={online ? "synced" : "local_only"} />
          <StatusBadge status={settings.appMode === "mock" ? "local_only" : "syncing"} />
        </View>
      </View>

      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Setting label="App mode" value={settings.appMode === "mock" ? "Mock field prototype" : "API mode"} />
        <Setting label="Auto sync" value={settings.autoSync ? "Enabled when online" : "Manual only"} />
        <Setting label="Last sync" value={settings.lastSyncAt ?? "Never"} />
        <Setting label="Storage usage" value={settings.storageUsageLabel} />
        <Setting label="Pending outbox" value={`${outbox.filter((item) => item.syncStatus !== "synced").length} records`} />
        <Setting label="App version" value="0.1.0 field prototype" />
        <PrimaryActionButton label="Clear Local Drafts (Prototype Reset)" variant="danger" onPress={clearDrafts} />
        <PrimaryActionButton label="Logout" variant="secondary" onPress={() => undefined} />
      </View>
    </AppShell>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.md }}>
      <Text style={sharedStyles.label}>{label}</Text>
      <Text style={sharedStyles.value}>{value}</Text>
    </View>
  );
}
