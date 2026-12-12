import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, getMatchingBorder, radius, shadows, spacing } from "../theme/theme";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastProps) {
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.container,
        {
          top: Math.max(insets.top, 12) + 6,
        },
      ]}
    >
      {toasts.map((toast) => (
        <ToastNotification key={toast.id} toast={toast} onDismiss={() => onDismiss(toast.id)} />
      ))}
    </View>
  );
}

function ToastNotification({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: () => void;
}) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(-16));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();

    const duration = toast.duration ?? (toast.type === "error" ? 4500 : 3200);
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -12,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onDismiss();
      });
    }, duration);

    return () => clearTimeout(timer);
  }, [opacity, translateY, toast.duration, toast.type, onDismiss]);

  const config = getToastConfig(toast.type);

  return (
    <Animated.View
      style={[
        styles.toastCard,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Ionicons name={config.icon} size={20} color={config.fg} style={styles.icon} />
      <Text accessibilityLiveRegion="polite" style={[styles.message, { color: config.text }]} numberOfLines={3}>
        {toast.message}
      </Text>
      <Pressable onPress={onDismiss} hitSlop={10} style={styles.closeBtn}>
        <Ionicons name="close" size={16} color={config.fg} />
      </Pressable>
    </Animated.View>
  );
}

function getToastConfig(type: ToastType) {
  switch (type) {
    case "success":
      return {
        bg: colors.greenSoft,
        border: getMatchingBorder(colors.greenSoft),
        fg: colors.green,
        text: "#0F3E22",
        icon: "checkmark-circle" as const,
      };
    case "error":
      return {
        bg: colors.redSoft,
        border: getMatchingBorder(colors.redSoft),
        fg: colors.red,
        text: "#4C1111",
        icon: "alert-circle" as const,
      };
    case "warning":
      return {
        bg: colors.amberSoft,
        border: getMatchingBorder(colors.amberSoft),
        fg: colors.amber,
        text: "#522C04",
        icon: "warning" as const,
      };
    case "info":
    default:
      return {
        bg: colors.blueSoft,
        border: getMatchingBorder(colors.blueSoft),
        fg: colors.blue,
        text: "#153366",
        icon: "information-circle" as const,
      };
  }
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: spacing.md,
    right: spacing.md,
    zIndex: 99999,
    alignItems: "center",
    gap: spacing.xs,
  },
  toastCard: {
    width: "100%",
    maxWidth: 520,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    ...shadows.lg,
  },
  icon: {
    marginRight: spacing.xs,
  },
  message: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  closeBtn: {
    marginLeft: spacing.xs,
    padding: 4,
  },
});
