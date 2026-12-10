import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type SegmentedControlProps<Value extends string> = {
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;
};

export function SegmentedControl<Value extends string>({ options, value, onChange, disabled = false }: SegmentedControlProps<Value>) {
  const { colors, layout, radius, space, type, motion } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{
      backgroundColor: colors.bg.sunken, borderRadius: radius.md,
      flexDirection: 'row', gap: space.xxs, padding: space.xxs,
    }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => ({
              flex: 1, justifyContent: 'center', minHeight: layout.minTouch, padding: space.xxs,
              borderRadius: radius.sm, backgroundColor: selected ? colors.bg.brand : undefined,
              opacity: disabled ? motion.disabledOpacity : pressed ? motion.pressedOpacity : 1,
            })}
          >
            <Text style={[type.label, { color: selected ? colors.text.onBrand : colors.text.secondary, textAlign: 'center' }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
