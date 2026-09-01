import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { colors, radius, sharedStyles, spacing } from "../theme/theme";

export function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={[sharedStyles.card, { gap: spacing.md }]}>
      <Text style={sharedStyles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  secureTextEntry,
  autoCapitalize,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: "default" | "email-address" | "numeric";
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: spacing.xxs }}>
      <Text style={sharedStyles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        placeholderTextColor={colors.subtle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          minHeight: multiline ? 96 : 44,
          borderRadius: radius.md,
          borderWidth: focused ? 1.5 : 1,
          borderColor: focused ? colors.primary : colors.line,
          backgroundColor: focused ? colors.white : "#FAFCFB",
          color: colors.ink,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          fontSize: 15,
          fontWeight: "400",
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
    </View>
  );
}
