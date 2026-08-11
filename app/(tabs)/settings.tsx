import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useFieldApp } from "../../state/FieldAppContext";
import { useAuth } from "../../state/AuthContext";
import { colors, radius, sharedStyles, spacing } from "../../theme/theme";

export default function SettingsScreen() {
  const { settings, online, outbox, clearDrafts } = useFieldApp();
  const { user, offlineAccess, signOut } = useAuth();
  const pendingCount = outbox.filter((item) => item.syncStatus !== "synced").length;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
  };

  return (
    <AppShell>
      <ScreenHeader 
        title="Field Settings" 
        subtitle="Manage local field cache parameters, database configurations, and active user authentication session." 
      />

      {/* User profile section */}
      <View style={[sharedStyles.card, { flexDirection: "row", alignItems: "center", gap: spacing.md }]}>
        {/* Avatar */}
        <View style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.primarySoft,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1.5,
          borderColor: colors.primary
        }}>
          <Text style={{
            color: colors.primary,
            fontSize: 20,
            fontWeight: "700",
            letterSpacing: 0.5
          }}>
            {getInitials(user?.fullName ?? "?")}
          </Text>
        </View>

        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "600" }}>{user?.fullName ?? "Field user"}</Text>
          <Text style={{ color: colors.muted, fontSize: 13 }}>{user?.role.replaceAll("_", " ") ?? ""} · {user?.organization ?? ""}</Text>
          <Text style={{ color: colors.subtle, fontSize: 12 }}>{user?.email ?? ""}</Text>
        </View>
      </View>

      {/* Settings list */}
      <View style={[sharedStyles.card, { gap: 0, paddingHorizontal: 0, paddingVertical: spacing.xs }]}>
        <SettingRow 
          icon="phone-portrait-outline" 
          label="App Mode" 
          value={offlineAccess ? "Downloaded missions (offline)" : online ? "Supabase connected" : "Offline"} 
        />
        <SettingRow 
          icon="sync-outline" 
          label="Auto Sync" 
          value={settings.autoSync ? "Enabled when online" : "Manual only"} 
        />
        <SettingRow 
          icon="time-outline" 
          label="Last Sync" 
          value={settings.lastSyncAt ?? "Never"} 
        />
        <SettingRow 
          icon="pie-chart-outline" 
          label="Storage Usage" 
          value={settings.storageUsageLabel} 
        />
        <SettingRow 
          icon="file-tray-stacked-outline" 
          label="Pending Outbox" 
          value={`${pendingCount} records`} 
          valueColor={pendingCount > 0 ? colors.amber : colors.muted}
        />
        <SettingRow 
          icon="information-circle-outline" 
          label="App Version" 
          value="0.1.0-stable" 
          isLast 
        />
      </View>

      {/* Buttons */}
      <View style={{ gap: spacing.sm }}>
        <PrimaryActionButton 
          label="Clear Local Drafts (Reset Cache)" 
          variant="danger" 
          icon="trash-outline"
          onPress={clearDrafts} 
        />
        <PrimaryActionButton 
          label="Logout Session" 
          variant="secondary" 
          icon="log-out-outline"
          onPress={() => void signOut()} 
        />
      </View>
    </AppShell>
  );
}

function SettingRow({ 
  icon, 
  label, 
  value, 
  valueColor = colors.muted, 
  isLast = false 
}: { 
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  valueColor?: string;
  isLast?: boolean;
}) {
  return (
    <View style={{ 
      flexDirection: "row", 
      alignItems: "center", 
      justifyContent: "space-between", 
      paddingVertical: spacing.md, 
      paddingHorizontal: spacing.md,
      borderBottomWidth: isLast ? 0 : 1,
      borderBottomColor: colors.lineLight
    }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <View style={{ 
          width: 32, 
          height: 32, 
          borderRadius: radius.sm, 
          backgroundColor: colors.surfaceAlt, 
          alignItems: "center", 
          justifyContent: "center" 
        }}>
          <Ionicons name={icon} size={16} color={colors.primary} />
        </View>
        <Text style={{ color: colors.ink, fontWeight: "500", fontSize: 14 }}>{label}</Text>
      </View>
      <Text style={{ color: valueColor, fontSize: 14, fontWeight: "500" }}>{value}</Text>
    </View>
  );
}
