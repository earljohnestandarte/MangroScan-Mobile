import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { ActivityIndicator, Platform, View } from "react-native";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, shadows, spacing } from "../../theme/theme";

const tabs = [
  { name: "index", title: "Work", icon: "grid" as const, iconOutline: "grid-outline" as const },
  { name: "missions", title: "Missions", icon: "navigate" as const, iconOutline: "navigate-outline" as const },
  { name: "checklists", title: "Checklists", icon: "checkbox" as const, iconOutline: "checkbox-outline" as const },
  { name: "uploads", title: "Uploads", icon: "cloud-upload" as const, iconOutline: "cloud-upload-outline" as const },
  { name: "sync", title: "Sync", icon: "sync" as const, iconOutline: "sync-outline" as const },
  { name: "validation", title: "Validate", icon: "leaf" as const, iconOutline: "leaf-outline" as const },
  { name: "settings", title: "Settings", icon: "settings" as const, iconOutline: "settings-outline" as const },
];

export default function TabsLayout() {
  const { isAuthenticated, authLoading, user } = useFieldApp();

  if (authLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          minHeight: Platform.OS === "ios" ? 84 : 68,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
          paddingTop: spacing.xs,
          backgroundColor: colors.surface,
          borderTopColor: colors.lineLight,
          borderTopWidth: 1,
          ...shadows.sm,
        },
        tabBarLabelStyle: {
          fontWeight: "600",
          fontSize: 10,
          letterSpacing: 0.2,
          marginTop: 2,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            href: tab.name === "validation" && user.role === "Drone Operator" ? null : undefined,
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? tab.icon : tab.iconOutline}
                size={22}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
