import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FieldInput } from "../components/FormSection";
import { useFieldApp } from "../state/FieldAppContext";
import { colors, radius, spacing, typography } from "../theme/theme";

export default function LoginScreen() {
  const { isAuthenticated, authLoading, login } = useFieldApp();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<TextInput>(null);
  const requestInFlight = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (authLoading) return <View style={styles.loading}>
    <ActivityIndicator accessibilityLabel="Checking sign-in status" color={colors.primary} size="large"/>
  </View>;
  if (isAuthenticated) return <Redirect href="/"/>;

  const canSubmit = Boolean(email.trim() && password && !submitting);
  const submit = async () => {
    if (!canSubmit || requestInFlight.current) return;
    requestInFlight.current = true;
    setSubmitting(true);
    setError("");
    Keyboard.dismiss();
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    try {
      await login(email.trim(), password);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Sign-in failed. Try again after checking your connection.");
    } finally {
      requestInFlight.current = false;
      setSubmitting(false);
    }
  };

  return <KeyboardAvoidingView style={styles.screen}
    behavior={Platform.select({ ios: "padding", android: "height" })}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, {
      paddingTop: insets.top + spacing.lg,
      paddingBottom: insets.bottom + spacing.lg,
      paddingLeft: insets.left + spacing.lg,
      paddingRight: insets.right + spacing.lg,
    }]}>
      <View style={styles.column}>
        <Image source={require("../assets/images/mangroscan-logo.png")} style={styles.wordmark} resizeMode="contain"
          accessible accessibilityLabel="MangroScan"/>
        <Image source={require("../assets/images/mangrove-aerial.png")} style={styles.coast} resizeMode="cover" accessible={false}/>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>Sign in</Text>
          <Text style={styles.description}>Open your assigned missions and submit field records.</Text>
        </View>
        {Boolean(error) && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        <FieldInput label="Email address" value={email} onChangeText={(value) => { setEmail(value); setError(""); }}
          autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email"
          textContentType="emailAddress" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()}/>
        <FieldInput label="Password" value={password} onChangeText={(value) => { setPassword(value); setError(""); }}
          inputRef={passwordRef} secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false}
          autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={() => void submit()}
          rightElement={<Pressable accessibilityLabel={showPassword ? "Hide password" : "Show password"} accessibilityRole="button"
            onPress={() => setShowPassword((visible) => !visible)} style={styles.visibility}>
            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={21} color={colors.inkSecondary}/>
          </Pressable>}/>
        <Pressable accessibilityRole="button" accessibilityLabel="Sign in" accessibilityState={{ disabled: !canSubmit, busy: submitting }}
          disabled={!canSubmit} onPress={() => void submit()} style={({ pressed }) => [styles.submit,
            !canSubmit && styles.disabled, pressed && styles.pressed]}>
          {submitting && <ActivityIndicator size="small" color={colors.white}/>}
          <Text style={styles.submitText}>{submitting ? "Signing in…" : "Sign in"}</Text>
        </Pressable>
      </View>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  content: { flexGrow: 1, justifyContent: "center", alignItems: "center" },
  column: { width: "100%", maxWidth: 420, gap: spacing.md },
  wordmark: { width: 174, height: 40, alignSelf: "flex-start" },
  coast: { width: "100%", height: 146, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  heading: { gap: spacing.xxs, marginBottom: spacing.xxs },
  title: { ...typography.display, color: colors.primary },
  description: { ...typography.body, color: colors.inkSecondary },
  error: { ...typography.body, color: colors.red, borderLeftWidth: 2, borderLeftColor: colors.red, paddingLeft: spacing.xs },
  visibility: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  submit: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs,
    minHeight: 48, borderRadius: radius.sm, backgroundColor: colors.primary, marginTop: spacing.xxs },
  disabled: { backgroundColor: colors.muted },
  pressed: { backgroundColor: colors.primaryDark },
  submitText: { color: colors.white, ...typography.bodyMedium },
});
