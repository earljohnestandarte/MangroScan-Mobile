import { Pressable, Text } from "react-native";
import { colors, radius, spacing } from "../theme/theme";

interface Props {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}

export function PrimaryActionButton({ label, onPress, variant = "primary", disabled }: Props) {
  const backgroundColor =
    variant === "primary" ? colors.green : variant === "danger" ? colors.red : colors.surfaceAlt;
  const color = variant === "secondary" ? colors.ink : "#fff";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 46,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.md,
        paddingHorizontal: spacing.lg,
        backgroundColor,
        borderWidth: variant === "secondary" ? 1 : 0,
        borderColor: colors.line,
        opacity: disabled ? 0.45 : pressed ? 0.82 : 1
      })}
    >
      <Text style={{ color, fontWeight: "800", fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}
