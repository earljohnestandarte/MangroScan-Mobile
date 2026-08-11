import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { FeedbackSnackbar } from "../components/FeedbackSnackbar";
import { resolveAuthRouteState } from "../services/authRouting";
import { AuthProvider, useAuth } from "../state/AuthContext";
import { FeedbackProvider } from "../state/FeedbackContext";
import { FieldAppProvider } from "../state/FieldAppContext";
import { colors } from "../theme/theme";

function RootNavigator() {
  const { session, user, loading, offlineAccess } = useAuth();
  const routeState = resolveAuthRouteState(
    loading,
    Boolean(session && user),
    Boolean(user && offlineAccess)
  );
  if (routeState === "loading") {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }
  return (
    <FieldAppProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={routeState === "sign_in"}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
        <Stack.Protected guard={routeState === "authenticated"}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
      </Stack>
      <FeedbackSnackbar />
    </FieldAppProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <FeedbackProvider>
        <RootNavigator />
      </FeedbackProvider>
    </AuthProvider>
  );
}
