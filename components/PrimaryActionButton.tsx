import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ActivityIndicator, Pressable, Text } from "react-native";
import { colors, radius, shadows, spacing, touchTarget } from "../theme/theme";

interface Props {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel?: string;
  fullWidth?: boolean;
}

export function PrimaryActionButton({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading = false,
  icon,
  accessibilityLabel,
  fullWidth,
}: Props) {
  const isPrimary = variant === "primary";
  const isDanger = variant === "danger";
  const isSecondary = variant === "secondary";

  const backgroundColor = isPrimary
    ? colors.primary
    : isDanger
      ? colors.red
      : colors.surfaceAlt;
  const textColor = isSecondary ? colors.ink : colors.white;

  const handlePress = () => {
    if (!disabled && !loading) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: Boolean(disabled || loading) }}
      disabled={disabled || loading}
      onPress={handlePress}
      style={({ pressed }) => ({
        minHeight: touchTarget.minimum,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.xs,
        borderRadius: radius.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.xs,
        backgroundColor,
        borderWidth: isSecondary ? 1 : 0,
        borderColor: colors.line,
        opacity: disabled || loading ? 0.58 : pressed ? 0.85 : 1,
        width: fullWidth ? "100%" : undefined,
        ...(isPrimary ? shadows.sm : {}),
      })}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : icon ? (
        <Ionicons name={icon} size={16} color={textColor} />
      ) : null}
      <Text style={{ color: textColor, fontWeight: "600", fontSize: 14 }}>
        {label}
      </Text>
    </Pressable>
  );
}
