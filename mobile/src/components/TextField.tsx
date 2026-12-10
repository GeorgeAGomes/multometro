import type { ComponentPropsWithRef, ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { InlineError } from './InlineError';

export type TextFieldProps = Omit<ComponentPropsWithRef<typeof TextInput>, 'style'> & {
  label: string;
  error?: string;
  trailing?: ReactNode;
};

export function TextField({ label, error, trailing, ...input }: TextFieldProps) {
  const { colors, layout, radius, space, type } = useTheme();
  return (
    <View style={{ gap: space.xxs }}>
      <Text style={[type.label, { color: colors.text.primary }]}>{label}</Text>
      <View style={{
        backgroundColor: colors.bg.field, borderColor: error ? colors.text.danger : colors.border.default,
        borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.sm,
        flexDirection: 'row', alignItems: 'center', minHeight: layout.controlHeight,
      }}>
        <TextInput
          accessibilityLabel={label}
          accessibilityState={{ disabled: input.editable === false }}
          placeholderTextColor={colors.text.secondary}
          {...input}
          style={[type.body, { color: colors.text.primary, flex: 1, padding: space.sm }]}
        />
        {trailing}
      </View>
      {error ? <InlineError message={error} /> : null}
    </View>
  );
}
