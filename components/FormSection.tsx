import { useState } from "react";
import {
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from "react-native";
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
  helperText,
  error,
  required,
  disabled,
  keyboardType,
  autoCapitalize,
  secureTextEntry,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  secureTextEntry?: boolean;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: spacing.xxs }}>
      <Text style={[sharedStyles.label, { color: error ? colors.error : colors.muted }]}>
        {label}{required ? " *" : ""}
      </Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        autoCapitalize={autoCapitalize}
        editable={!disabled}
        keyboardType={keyboardType}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        placeholderTextColor={colors.subtle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        secureTextEntry={secureTextEntry}
        style={{
          minHeight: multiline ? 96 : 44,
          borderRadius: radius.md,
          borderWidth: focused ? 1.5 : 1,
          borderColor: error ? colors.error : focused ? colors.focusRing : colors.line,
          backgroundColor: disabled ? colors.disabledSurface : focused ? colors.white : colors.mutedSurface,
          color: disabled ? colors.disabledText : colors.ink,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          fontSize: 15,
          fontWeight: "400",
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={{ color: colors.error, fontSize: 12, lineHeight: 17 }}>
          {error}
        </Text>
      ) : helperText ? (
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }}>{helperText}</Text>
      ) : null}
    </View>
  );
}
