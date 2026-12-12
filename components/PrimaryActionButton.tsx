import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable, Text } from "react-native";
import { colors, radius, shadows, spacing } from "../theme/theme";

interface Props {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

export function PrimaryActionButton({
  label,
  onPress,
  variant = "primary",
  disabled,
  icon,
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
    if (!disabled) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      onPress();
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => ({
        minHeight: 44,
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
        opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
        ...(isPrimary ? shadows.sm : {}),
      })}
    >
      {icon ? (
        <Ionicons name={icon} size={16} color={textColor} />
      ) : null}
      <Text style={{ color: textColor, fontWeight: "600", fontSize: 14 }}>
        {label}
      </Text>
    </Pressable>
  );
}
