import { Text, View } from "react-native";
import type { ChecklistItemState } from "../types/domain";
import { colors, sharedStyles, spacing } from "../theme/theme";
import { SegmentedChoice } from "./SegmentedChoice";

export function ChecklistItem({
  item,
  onChange
}: {
  item: ChecklistItemState;
  onChange: (value: ChecklistItemState["value"]) => void;
}) {
  return (
    <View
      style={[
        sharedStyles.card,
        {
          padding: spacing.md,
          shadowOpacity: 0,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.md
        }
      ]}
    >
      <Text style={{ color: colors.ink, fontSize: 15, fontWeight: "800", flex: 1 }}>{item.label}</Text>
      <SegmentedChoice
        value={item.value}
        onChange={onChange}
        options={[
          { label: "Pass", value: "pass" },
          { label: "Fail", value: "fail" },
          { label: "N/A", value: "na" }
        ]}
      />
    </View>
  );
}
