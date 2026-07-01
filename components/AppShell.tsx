import { ScrollView, useWindowDimensions, View } from "react-native";
import { colors, sharedStyles, spacing } from "../theme/theme";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const maxWidth = width >= 980 ? 1180 : undefined;
  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={{ paddingBottom: 40 }}>
      <View
        style={{
          width: "100%",
          maxWidth,
          alignSelf: "center",
          paddingHorizontal: width >= 760 ? spacing.xl : spacing.md,
          paddingTop: width >= 760 ? spacing.xl : spacing.lg,
          gap: spacing.lg,
          backgroundColor: colors.bg
        }}
      >
        {children}
      </View>
    </ScrollView>
  );
}
