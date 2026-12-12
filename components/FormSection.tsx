import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  Pressable,
  ReturnKeyTypeOptions,
  StyleProp,
  Text,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { colors, radius, shadows, sharedStyles, spacing } from "../theme/theme";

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
  leftIcon,
  rightElement,
  onSubmitEditing,
  returnKeyType,
  inputRef,
  autoComplete,
  textContentType,
  autoCorrect,
  error,
  containerStyle,
  inputStyle,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad" | "url";
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightElement?: React.ReactNode;
  onSubmitEditing?: () => void;
  returnKeyType?: ReturnKeyTypeOptions;
  inputRef?: any;
  autoComplete?: any;
  textContentType?: any;
  autoCorrect?: boolean;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}) {
  const [focused, setFocused] = useState(false);
  const fallbackRef = useRef<TextInput>(null);
  const effectiveRef = inputRef || fallbackRef;

  const handleContainerPress = () => {
    if (effectiveRef && "current" in effectiveRef && effectiveRef.current) {
      effectiveRef.current.focus();
    }
  };

  // When no accessories or icons are present (e.g. notes, descriptions, simple inputs),
  // render the TextInput directly as the box so every pixel is a direct native touch receiver
  if (!leftIcon && !rightElement) {
    return (
      <View style={[{ gap: spacing.xxs }, containerStyle]}>
        <Text style={sharedStyles.label}>{label}</Text>
        <TextInput
          ref={effectiveRef}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          multiline={multiline}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          textContentType={textContentType}
          autoCorrect={autoCorrect}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          placeholderTextColor={colors.subtle}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            {
              minHeight: multiline ? 96 : 48,
              borderRadius: radius.md,
              borderWidth: focused ? 1.5 : 1,
              borderColor: error ? colors.red : focused ? colors.primary : colors.line,
              backgroundColor: focused ? colors.white : "#FAFCFB",
              color: colors.ink,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              fontSize: 15,
              fontWeight: "400",
              textAlignVertical: multiline ? "top" : "center",
              ...(focused ? shadows.sm : {}),
            },
            inputStyle,
          ]}
        />
        {error ? (
          <Text style={{ color: colors.red, fontSize: 12, marginTop: 2 }}>{error}</Text>
        ) : null}
      </View>
    );
  }

  // When icons or accessories are present (e.g. email/password in login),
  // wrap in a Pressable that forwards touches to the input ref
  return (
    <View style={[{ gap: spacing.xxs }, containerStyle]}>
      <Text style={sharedStyles.label}>{label}</Text>
      <Pressable
        onPress={handleContainerPress}
        style={{
          minHeight: multiline ? 96 : 48,
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          borderRadius: radius.md,
          borderWidth: focused ? 1.5 : 1,
          borderColor: error ? colors.red : focused ? colors.primary : colors.line,
          backgroundColor: focused ? colors.white : "#FAFCFB",
          paddingHorizontal: spacing.sm,
          ...(focused ? shadows.sm : {}),
        }}
      >
        {leftIcon ? (
          <View
            style={{
              marginRight: spacing.xs,
              marginTop: multiline ? spacing.xs : 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={leftIcon}
              size={18}
              color={error ? colors.red : focused ? colors.primary : colors.muted}
            />
          </View>
        ) : null}
        <TextInput
          ref={effectiveRef}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          multiline={multiline}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          textContentType={textContentType}
          autoCorrect={autoCorrect}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          placeholderTextColor={colors.subtle}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            {
              flex: 1,
              minHeight: multiline ? 88 : 44,
              color: colors.ink,
              paddingVertical: spacing.sm,
              paddingHorizontal: leftIcon ? spacing.xxs : spacing.xs,
              fontSize: 15,
              fontWeight: "400",
              textAlignVertical: multiline ? "top" : "center",
            },
            inputStyle,
          ]}
        />
        {rightElement ? (
          <View
            style={{
              marginLeft: spacing.xs,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {rightElement}
          </View>
        ) : null}
      </Pressable>
      {error ? (
        <Text style={{ color: colors.red, fontSize: 12, marginTop: 2 }}>{error}</Text>
      ) : null}
    </View>
  );
}
