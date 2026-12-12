import * as Haptics from "expo-haptics";
import { Pressable, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";

export function SegmentedChoice<T extends string>({
  value,
  options,
  onChange,
  labelPrefix,
}: {
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
  labelPrefix?: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={labelPrefix ? `${labelPrefix}, ${option.label}` : option.label}
            accessibilityState={{ selected }}
            onPress={() => {
              void Haptics.selectionAsync().catch(() => undefined);
              onChange(option.value);
            }}
            style={({ pressed }) => ({
              minHeight: 44,
              borderRadius: radius.sm,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xs,
              borderWidth: 1,
              borderColor: selected ? colors.primary : colors.line,
              backgroundColor: selected ? colors.primarySoft : colors.surface,
              justifyContent: "center",
              alignItems: "center",
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text
              style={{
                color: selected ? colors.primary : colors.muted,
                fontWeight: selected ? "600" : "500",
                fontSize: 14,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
