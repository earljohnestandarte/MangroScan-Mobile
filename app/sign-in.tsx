import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { mobileConfig } from "../config/env";
import { useAuth } from "../state/AuthContext";
import { useFeedback } from "../state/FeedbackContext";
import { colors, radius, shadows, spacing, typography } from "../theme/theme";
import BrandLogo from "../assets/logos/MangroScan Drone Logo.png";

export default function SignInScreen() {
  const { signIn, loading, error } = useAuth();
  const { notify } = useFeedback();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const submit = async () => {
    setLocalError("");
    if (!email.trim() || !password) {
      setLocalError("Enter your email and password.");
      notify({
        dedupeKey: "login-validation",
        message: "Enter your email and password.",
        title: "Sign-in details required",
        tone: "warning",
      });
      return;
    }
    try {
      await signIn(email, password);
      notify({
        dedupeKey: `login-success:${email.trim().toLowerCase()}`,
        message: "Your authorized field workspace is ready.",
        title: "Signed in",
        tone: "success",
      });
    } catch (failure) {
      notify({
        dedupeKey: `login-failed:${email.trim().toLowerCase()}`,
        message: failure instanceof Error ? failure.message : "Check your credentials and connection, then try again.",
        title: "Sign in failed",
        tone: "error",
      });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.bg, justifyContent: "center" }}
    >
      <View style={{ padding: spacing.xl, alignItems: "center" }}>
        <View style={{
          width: "100%",
          maxWidth: 440,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.lineLight,
          padding: spacing.xl,
          gap: spacing.md,
          ...shadows.lg,
        }}>
          <View style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            alignItems: "center",
            justifyContent: "center",
          }}>
            <Image
              source={BrandLogo}
              style={{ width: 96, height: 96, resizeMode: "contain" }}
            />
          </View>
          <View style={{ gap: spacing.xxs }}>
            <Text style={{ color: colors.ink, ...typography.display }}>MangroScan Field</Text>
            <Text style={{ color: colors.muted, lineHeight: 20 }}>
              Sign in online to download assigned missions. Previously downloaded missions remain available offline.
            </Text>
          </View>
          <View style={{ gap: spacing.xxs }}>
            <Text style={{ color: colors.inkSecondary, fontWeight: "600" }}>Email</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onChangeText={setEmail}
              placeholder="field.user@example.org"
              placeholderTextColor={colors.subtle}
              style={{
                minHeight: 46,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: radius.md,
                paddingHorizontal: spacing.md,
                color: colors.ink,
              }}
              value={email}
            />
          </View>
          <View style={{ gap: spacing.xxs }}>
            <Text style={{ color: colors.inkSecondary, fontWeight: "600" }}>Password</Text>
            <TextInput
              autoComplete="current-password"
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={colors.subtle}
              secureTextEntry
              style={{
                minHeight: 46,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: radius.md,
                paddingHorizontal: spacing.md,
                color: colors.ink,
              }}
              value={password}
            />
          </View>
          {(localError || error || mobileConfig.configurationError) ? (
            <View style={{
              backgroundColor: colors.redSoft,
              borderRadius: radius.md,
              padding: spacing.sm,
              flexDirection: "row",
              gap: spacing.xs,
            }}>
              <Ionicons name="alert-circle" size={18} color={colors.red} />
              <Text style={{ color: colors.red, flex: 1 }}>
                {localError || error || mobileConfig.configurationError}
              </Text>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={loading || !mobileConfig.configured}
            onPress={() => void submit()}
            style={({ pressed }) => ({
              minHeight: 48,
              borderRadius: radius.md,
              backgroundColor: colors.primary,
              opacity: loading || !mobileConfig.configured ? 0.5 : pressed ? 0.85 : 1,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: spacing.xs,
            })}
          >
            {loading ? <ActivityIndicator color={colors.white} /> : <Ionicons name="log-in-outline" size={19} color={colors.white} />}
            <Text style={{ color: colors.white, fontWeight: "700" }}>
              {loading ? "Signing in…" : "Sign In"}
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
