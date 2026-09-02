import { Redirect } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";
import { FieldInput, FormSection } from "../components/FormSection";
import { PrimaryActionButton } from "../components/PrimaryActionButton";
import { useFieldApp } from "../state/FieldAppContext";
import { colors, spacing, typography } from "../theme/theme";

export default function LoginScreen() {
  const { isAuthenticated, authLoading, login } = useFieldApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  if (authLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/" />;
  }

  const canSubmit = email.trim().length > 0 && password.length > 0 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(undefined);
    try {
      await login(email.trim(), password);
    } catch {
      setError("Unable to sign in. Check your email and password and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: "center" }}>
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.lg, width: "100%", maxWidth: 420, alignSelf: "center" }}>
        <View style={{ alignItems: "center", gap: spacing.xs, marginBottom: spacing.md }}>
          <Image source={require("../assets/images/icon.png")} style={{ width: 64, height: 64, borderRadius: 16 }} />
          <Text style={[typography.display, { color: colors.ink }]}>MangroScan</Text>
          <Text style={{ color: colors.muted, fontSize: 14 }}>Sign in to download your assigned field work</Text>
        </View>

        <FormSection title="Field Sign In">
          <FieldInput label="Email" value={email} onChangeText={setEmail} placeholder="you@mangroscan.ph" autoCapitalize="none" keyboardType="email-address" />
          <FieldInput label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
          {error ? <Text style={{ color: colors.red, fontSize: 13 }}>{error}</Text> : null}
          <PrimaryActionButton label={submitting ? "Signing in..." : "Sign In"} onPress={handleSubmit} disabled={!canSubmit} icon="log-in-outline" />
        </FormSection>
      </View>
    </View>
  );
}
