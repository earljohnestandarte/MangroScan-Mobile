import { Tabs } from "expo-router";
import { Text, type ColorValue } from "react-native";
import { colors } from "../../theme/theme";

const tabs = [
  ["index", "Dashboard", "⌂"],
  ["missions", "Missions", "◎"],
  ["checklists", "Checklists", "✓"],
  ["uploads", "Upload Queue", "⇧"],
  ["sync", "Sync Center", "↻"],
  ["validation", "Validation", "⌖"],
  ["settings", "Settings", "⚙"]
] as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          minHeight: 68,
          paddingBottom: 10,
          paddingTop: 8,
          borderTopColor: colors.line
        },
        tabBarLabelStyle: { fontWeight: "800", fontSize: 11 }
      }}
    >
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => <TabIcon icon={icon} color={color} />
          }}
        />
      ))}
    </Tabs>
  );
}

function TabIcon({ icon, color }: { icon: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 18, fontWeight: "900" }}>{icon}</Text>;
}
