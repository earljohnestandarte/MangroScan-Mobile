import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { MetricCard } from "../../components/MetricCard";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, spacing } from "../../theme/theme";

export default function SyncScreen() {
  const { online, outbox, uploads, checklists, flights, validations, settings, syncNow, retryFailed } = useFieldApp();
  const pending = outbox.filter((item) => item.syncStatus === "pending_sync").length;
  const failed = outbox.filter((item) => item.syncStatus === "failed").length;
  const conflicts = outbox.filter((item) => item.syncStatus === "conflict").length;

  return (
    <AppShell>
      <ScreenHeader 
        title="Sync Center" 
        subtitle="Outbox queue manager for offline field records, metadata sync, and large media files." 
      />

      {/* Main Connection Status & Metrics */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <MetricCard 
          label="Connection" 
          value={online ? "Online" : "Offline"} 
          hint="Actions work offline and queue automatically" 
          icon={online ? "wifi" : "wifi-outline"}
          accentColor={online ? colors.green : colors.amber}
        />
        <MetricCard 
          label="Pending Sync" 
          value={pending} 
          hint="Awaiting automated or manual trigger" 
          icon="time-outline"
          accentColor={colors.blue}
        />
        <MetricCard 
          label="Failed Syncs" 
          value={failed} 
          hint="Failed items can be retried safely" 
          icon="alert-circle-outline"
          accentColor={colors.red}
        />
        <MetricCard 
          label="Conflicts" 
          value={conflicts} 
          hint="Needs manual validation review" 
          icon="git-compare-outline"
          accentColor={colors.purple}
        />
      </View>

      {/* Sync Actions Card */}
      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Ionicons name="sync-circle-outline" size={20} color={colors.primary} />
          <Text style={sharedStyles.sectionTitle}>Sync Actions</Text>
        </View>
        <Text style={{ color: colors.muted, fontSize: 14 }}>
          Last synchronized: <Text style={{ fontWeight: "600", color: colors.ink }}>{settings.lastSyncAt ?? "Never"}</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
          <PrimaryActionButton 
            label="Sync Now" 
            icon="sync-outline" 
            onPress={syncNow} 
          />
          <PrimaryActionButton 
            label="Retry Failed" 
            variant="secondary" 
            icon="refresh-outline" 
            onPress={retryFailed} 
          />
        </View>
      </View>

      {/* Outbox Categories Breakdown */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <MetricCard 
          label="Queued Uploads" 
          value={uploads.filter((item) => item.syncStatus !== "synced").length} 
          hint="Drone data captures" 
          icon="cloud-upload-outline"
          accentColor={colors.primary}
        />
        <MetricCard 
          label="Checklist Records" 
          value={checklists.filter((item) => item.syncStatus !== "synced").length} 
          hint="Safety checks pending" 
          icon="checkbox-outline"
          accentColor={colors.primary}
        />
        <MetricCard 
          label="Flight Updates" 
          value={flights.filter((item) => item.syncStatus !== "synced").length} 
          hint="Flight logs to sync" 
          icon="airplane-outline"
          accentColor={colors.primary}
        />
        <MetricCard 
          label="Validation Drafts" 
          value={validations.filter((item) => item.syncStatus !== "synced").length} 
          hint="Ground-truth samples" 
          icon="leaf-outline"
          accentColor={colors.primary}
        />
      </View>

      {/* Outbox Queue List */}
      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Ionicons name="list-circle-outline" size={20} color={colors.ink} />
          <Text style={sharedStyles.sectionTitle}>Outbox Queue</Text>
        </View>
        
        {outbox.length === 0 ? (
          <EmptyState
            icon="checkmark-done-outline"
            title="All caught up"
            message="All local field records are synchronized. The outbox queue is empty."
          />
        ) : (
          outbox.map((item, index) => {
            const isFailed = item.syncStatus === "failed";
            const isConflict = item.syncStatus === "conflict";
            
            return (
              <View 
                key={item.localId} 
                style={{ 
                  borderTopWidth: index > 0 ? 1 : 0, 
                  borderTopColor: colors.lineLight, 
                  paddingTop: index > 0 ? spacing.md : 0, 
                  gap: spacing.xs 
                }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md, alignItems: "flex-start" }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.ink, fontWeight: "600", fontSize: 15 }}>
                      {item.entityType.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase())} · {item.operationType.toUpperCase()}
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>
                      Modified: {item.updatedAt} · Retry Count: {item.retryCount}
                    </Text>
                  </View>
                  <StatusBadge status={item.syncStatus} />
                </View>
                
                {item.errorMessage ? (
                  <View style={{ 
                    flexDirection: "row", 
                    alignItems: "center", 
                    gap: spacing.xs, 
                    backgroundColor: colors.redSoft, 
                    padding: spacing.xs, 
                    borderRadius: radius.sm 
                  }}>
                    <Ionicons name="alert-circle" size={14} color={colors.red} />
                    <Text style={{ color: colors.red, fontSize: 12, fontWeight: "500" }}>{item.errorMessage}</Text>
                  </View>
                ) : null}
                
                {isConflict ? (
                  <View style={{ 
                    flexDirection: "row", 
                    alignItems: "center", 
                    gap: spacing.xs, 
                    backgroundColor: colors.purpleSoft, 
                    padding: spacing.xs, 
                    borderRadius: radius.sm 
                  }}>
                    <Ionicons name="git-compare" size={14} color={colors.purple} />
                    <Text style={{ color: colors.purple, fontSize: 12, fontWeight: "500" }}>
                      Conflict resolution required: local draft differs from remote server state.
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </View>
    </AppShell>
  );
}
