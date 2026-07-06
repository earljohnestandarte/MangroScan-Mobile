import { ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../theme/theme";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const maxWidth = width >= 980 ? 1180 : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: spacing.xxl + insets.bottom,
          paddingTop: insets.top + spacing.md,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            width: "100%",
            maxWidth,
            alignSelf: "center",
            paddingHorizontal: width >= 760 ? spacing.xl : spacing.md,
            gap: spacing.lg,
          }}
        >
          {children}
        </View>
      </ScrollView>
    </View>
  );
}
