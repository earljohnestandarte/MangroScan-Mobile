import { Text, TextInput, View } from "react-native";
import { colors, radius, sharedStyles, spacing } from "../theme/theme";

export function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={[sharedStyles.card, { gap: spacing.md }]}>
      <Text style={{ color: colors.ink, fontSize: 17, fontWeight: "900" }}>{title}</Text>
      {children}
    </View>
  );
}

export function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={sharedStyles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        placeholderTextColor="#91a29b"
        style={{
          minHeight: multiline ? 96 : 48,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: "#fbfdfb",
          color: colors.ink,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          fontSize: 15,
          textAlignVertical: multiline ? "top" : "center"
        }}
      />
    </View>
  );
}
