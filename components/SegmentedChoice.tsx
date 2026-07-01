import { Pressable, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";

export function SegmentedChoice<T extends string>({
  value,
  options,
  onChange
}: {
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
}) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={{
              borderRadius: radius.pill,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderWidth: 1,
              borderColor: selected ? colors.green : colors.line,
              backgroundColor: selected ? colors.greenSoft : colors.surface
            }}
          >
            <Text style={{ color: selected ? colors.green : colors.muted, fontWeight: "900" }}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
