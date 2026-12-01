import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { FieldAppProvider } from "../state/FieldAppContext";
import { ToastProvider } from "../state/ToastContext";

export default function RootLayout() {
  return (
    <ToastProvider>
      <FieldAppProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </FieldAppProvider>
    </ToastProvider>
  );
}
