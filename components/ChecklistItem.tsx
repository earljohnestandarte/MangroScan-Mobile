import { Text, View } from "react-native";
import type { ChecklistItemState } from "../types/domain";
import { colors, radius, spacing, shadows } from "../theme/theme";
import { SegmentedChoice } from "./SegmentedChoice";

const stateThemes: Record<string, { border: string; bg: string }> = {
  pass: { border: colors.green, bg: colors.greenSoft },
  fail: { border: colors.red, bg: colors.redSoft },
  na: { border: colors.line, bg: colors.surface },
};

export function ChecklistItem({
  item,
  onChange,
}: {
  item: ChecklistItemState;
  onChange: (value: ChecklistItemState["value"]) => void;
}) {
  const theme = stateThemes[item.value] ?? stateThemes.na;

  return (
    <View
      style={{
        backgroundColor: theme.bg,
        borderWidth: 1,
        borderColor: theme.border,
        borderRadius: radius.md,
        padding: spacing.md,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.md,
        ...shadows.sm,
      }}
    >
      <Text
        style={{
          color: colors.ink,
          fontSize: 15,
          fontWeight: "500",
          flex: 1,
        }}
      >
        {item.label}
      </Text>
      <SegmentedChoice
        value={item.value}
        onChange={onChange}
        options={[
          { label: "Pass", value: "pass" },
          { label: "Fail", value: "fail" },
          { label: "N/A", value: "na" },
        ]}
      />
    </View>
  );
}
