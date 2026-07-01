import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { FieldAppProvider } from "../state/FieldAppContext";

export default function RootLayout() {
  return (
    <FieldAppProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </FieldAppProvider>
  );
}
