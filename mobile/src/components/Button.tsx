import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'link';
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
};

export function Button({ label, onPress, variant = 'primary', disabled = false, loading = false, icon }: ButtonProps) {
  const { colors, layout, motion, radius, space, type } = useTheme();
  const variants = {
    primary: { backgroundColor: colors.bg.accent, color: colors.text.onAccent },
    secondary: { backgroundColor: colors.bg.surface, color: colors.text.link, borderColor: colors.border.default },
    danger: { backgroundColor: colors.status.negative.bg, color: colors.text.danger },
    link: { color: colors.text.link },
  };
  const { color, ...surface } = variants[variant];
  const unavailable = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: unavailable, busy: loading }}
      disabled={unavailable}
      onPress={onPress}
      style={({ pressed }) => [{
        minHeight: layout.controlHeight, borderRadius: radius.sm, padding: space.sm,
        justifyContent: 'center', borderWidth: variant === 'secondary' ? StyleSheet.hairlineWidth : 0,
        opacity: disabled ? motion.disabledOpacity : pressed ? motion.pressedOpacity : 1,
      }, surface]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs,
          opacity: loading ? 0 : 1,
        }}
      >
        {icon ? <Ionicons name={icon} color={color} size={layout.iconSize} /> : null}
        <Text style={[type.button, { color, textAlign: 'center', flexShrink: 1 }]}>{label}</Text>
      </View>
      {loading ? (
        <View style={[StyleSheet.absoluteFill, { justifyContent: 'center' }]} pointerEvents="none">
          <ActivityIndicator color={color} />
        </View>
      ) : null}
    </Pressable>
  );
}
