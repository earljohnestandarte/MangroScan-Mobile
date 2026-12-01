import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FieldInput } from "../components/FormSection";
import { useFieldApp } from "../state/FieldAppContext";
import { colors, radius, shadows, spacing, typography } from "../theme/theme";

export default function LoginScreen() {
  const { isAuthenticated, authLoading, login } = useFieldApp();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<TextInput>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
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
    Keyboard.dismiss();
    setSubmitting(true);
    setError(undefined);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await login(email.trim(), password);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please verify your email and password, or check network connectivity.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* Ambient background decoration */}
      <View pointerEvents="none" style={styles.ambientTopGlow} />
      <View pointerEvents="none" style={styles.ambientAccentGlow} />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingTop: Math.max(insets.top + spacing.md, spacing.xl),
                paddingBottom: Math.max(insets.bottom + spacing.lg, spacing.xxl),
              },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <View style={styles.contentWrapper}>
              {/* BRAND HERO SECTION */}
              <View style={styles.heroSection}>
                <Image
                  source={require("../assets/images/mangroscan-drone-logo.png")}
                  style={styles.logoDroneImage}
                  resizeMode="contain"
                />

                {/* MangroScan Web Brand Wordmark */}
                <Image
                  source={require("../assets/images/mangroscan-logo.png")}
                  style={styles.logoWordmarkImage}
                  resizeMode="contain"
                />

                {/* Operational Tag Pill */}
                <View style={styles.tagPill}>
                  <View style={styles.tagPillDot} />
                  <Text style={styles.tagPillText}>FIELD OPERATIONS & FLIGHT CLIENT</Text>
                </View>

                <Text style={styles.heroSubtitle}>
                  Sign in to download assigned missions, capture drone flight data, and record ground-truth validations.
                </Text>
              </View>

              {/* CARD FORM */}
              <View style={styles.formCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderIcon}>
                    <Ionicons name="person-circle-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={styles.cardHeaderTextGroup}>
                    <Text style={styles.cardTitle}>Field Sign In</Text>
                    <Text style={styles.cardSubtitle}>Authorized researcher & pilot access</Text>
                  </View>
                </View>

                {/* Error Banner */}
                {error ? (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle" size={18} color={colors.red} style={styles.errorIcon} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                {/* Email Field */}
                <FieldInput
                  label="Email Address"
                  leftIcon="mail-outline"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (error) setError(undefined);
                  }}
                  placeholder="you@mangroscan.ph"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                {/* Password Field with Eye Toggle */}
                <FieldInput
                  label="Password"
                  leftIcon="lock-closed-outline"
                  inputRef={passwordRef}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (error) setError(undefined);
                  }}
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="go"
                  onSubmitEditing={handleSubmit}
                  rightElement={
                    <TouchableOpacity
                      activeOpacity={0.7}
                      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                      onPress={() => setShowPassword((prev) => !prev)}
                      accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                      accessibilityRole="button"
                      style={styles.eyeButton}
                    >
                      <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color={showPassword ? colors.primary : colors.muted}
                      />
                    </TouchableOpacity>
                  }
                />

                {/* Submit Action Button */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Sign in"
                  disabled={!canSubmit}
                  onPress={handleSubmit}
                  style={({ pressed }) => [
                    styles.submitButton,
                    !canSubmit && styles.submitButtonDisabled,
                    pressed && canSubmit && styles.submitButtonPressed,
                  ]}
                >
                  {submitting ? (
                    <View style={styles.buttonContentRow}>
                      <ActivityIndicator color={colors.white} size="small" />
                      <Text style={styles.submitButtonText}>Authenticating...</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonContentRow}>
                      <Ionicons name="log-in-outline" size={18} color={colors.white} />
                      <Text style={styles.submitButtonText}>Sign In to Field App</Text>
                    </View>
                  )}
                </Pressable>
              </View>

              {/* FOOTER & SECURITY LINEAGE */}
              <View style={styles.footerContainer}>
                <View style={styles.securityRow}>
                  <Ionicons name="shield-checkmark-outline" size={14} color={colors.muted} />
                  <Text style={styles.securityText}>
                    Encrypted credentials · Offline-ready local database
                  </Text>
                </View>
                <Text style={styles.versionText}>
                  MangroScan AI UAV Platform · Field Client
                </Text>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  ambientTopGlow: {
    position: "absolute",
    top: -80,
    alignSelf: "center",
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: colors.primarySoft,
    opacity: 0.65,
  },
  ambientAccentGlow: {
    position: "absolute",
    top: -20,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.secondarySoft,
    opacity: 0.5,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  heroSection: {
    alignItems: "center",
    gap: spacing.xs,
  },
  logoBadgeContainer: {
    width: 90,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xxs,
    ...shadows.md,
  },
  logoDroneImage: {
    width: 76,
    height: 56,
  },
  logoWordmarkImage: {
    width: 215,
    height: 36,
    marginTop: spacing.xxs,
  },
  tagPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderColor: "#C6ECD9",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
  tagPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  tagPillText: {
    color: colors.primaryDark,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  heroSubtitle: {
    color: colors.muted,
    fontSize: 13.5,
    lineHeight: 19,
    textAlign: "center",
    paddingHorizontal: spacing.xs,
    marginTop: spacing.xxs,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderColor: colors.lineLight,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.lg,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingBottom: spacing.xxs,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineLight,
  },
  cardHeaderIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeaderTextGroup: {
    flex: 1,
  },
  cardTitle: {
    ...typography.heading,
    fontSize: 18,
    color: colors.ink,
  },
  cardSubtitle: {
    fontSize: 12.5,
    color: colors.muted,
    marginTop: 1,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xs,
    backgroundColor: colors.redSoft,
    borderColor: "#FCD0D0",
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  errorIcon: {
    marginTop: 1,
  },
  errorText: {
    flex: 1,
    color: colors.red,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  eyeButton: {
    padding: spacing.xxs,
    justifyContent: "center",
    alignItems: "center",
  },
  submitButton: {
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xxs,
    ...shadows.sm,
  },
  submitButtonDisabled: {
    opacity: 0.5,
    backgroundColor: colors.primary,
  },
  submitButtonPressed: {
    opacity: 0.88,
    backgroundColor: colors.primaryDark,
  },
  buttonContentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  footerContainer: {
    alignItems: "center",
    gap: spacing.xxs,
    marginTop: spacing.xxs,
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  securityText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "500",
  },
  versionText: {
    color: colors.subtle,
    fontSize: 11,
    fontWeight: "500",
  },
});
