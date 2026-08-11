import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFeedback, type FeedbackTone } from "../state/FeedbackContext";
import { colors, radius, shadows, spacing } from "../theme/theme";

const toneTheme: Record<FeedbackTone, {
  background: string;
  border: string;
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = {
  success: {
    background: colors.greenSoft,
    border: colors.successBorder,
    color: colors.green,
    icon: "checkmark-circle",
  },
  error: {
    background: colors.redSoft,
    border: colors.errorBorder,
    color: colors.red,
    icon: "alert-circle",
  },
  warning: {
    background: colors.amberSoft,
    border: colors.warningBorder,
    color: colors.amber,
    icon: "warning",
  },
  info: {
    background: colors.blueSoft,
    border: colors.infoBorder,
    color: colors.blue,
    icon: "information-circle",
  },
};

export function FeedbackSnackbar() {
  const { current, dismiss } = useFeedback();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(18)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReducedMotion);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!current) return;
    translateY.setValue(reducedMotion ? 0 : 18);
    opacity.setValue(0);
    Animated.parallel([
      Animated.timing(translateY, {
        duration: reducedMotion ? 0 : 180,
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        duration: reducedMotion ? 0 : 160,
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, [current, opacity, reducedMotion, translateY]);

  if (!current) return null;
  const theme = toneTheme[current.tone];

  return (
    <View
      pointerEvents="box-none"
      style={[StyleSheet.absoluteFill, { justifyContent: "flex-end", zIndex: 1_000 }]}
    >
      <Animated.View
        accessibilityLiveRegion={current.tone === "error" ? "assertive" : "polite"}
        accessibilityRole="alert"
        style={{
          alignSelf: "center",
          backgroundColor: theme.background,
          borderColor: theme.border,
          borderRadius: radius.lg,
          borderWidth: 1,
          bottom: insets.bottom + 76,
          flexDirection: "row",
          gap: spacing.sm,
          marginHorizontal: spacing.md,
          maxWidth: 560,
          opacity,
          padding: spacing.md,
          transform: [{ translateY }],
          width: "92%",
          ...shadows.lg,
        }}
      >
        <Ionicons color={theme.color} name={theme.icon} size={22} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: colors.ink, fontSize: 14, fontWeight: "700" }}>
            {current.title}
          </Text>
          {current.message ? (
            <Text style={{ color: colors.inkSecondary, fontSize: 13, lineHeight: 18 }}>
              {current.message}
            </Text>
          ) : null}
          {current.action ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                current.action?.onPress();
                dismiss();
              }}
              style={({ pressed }) => ({
                alignSelf: "flex-start",
                minHeight: 44,
                justifyContent: "center",
                opacity: pressed ? 0.72 : 1,
              })}
            >
              <Text style={{ color: theme.color, fontSize: 13, fontWeight: "700" }}>
                {current.action.label}
              </Text>
            </Pressable>
          ) : null}
        </View>
        <Pressable
          accessibilityLabel="Dismiss message"
          accessibilityRole="button"
          hitSlop={8}
          onPress={dismiss}
          style={({ pressed }) => ({
            alignItems: "center",
            height: 44,
            justifyContent: "center",
            margin: -spacing.sm,
            opacity: pressed ? 0.65 : 1,
            width: 44,
          })}
        >
          <Ionicons color={colors.muted} name="close" size={20} />
        </Pressable>
      </Animated.View>
    </View>
  );
}
