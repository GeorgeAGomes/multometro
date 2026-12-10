import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type IconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'default' | 'onScanner';
};

export function IconButton({ icon, label, onPress, disabled = false, tone = 'default' }: IconButtonProps) {
  const { colors, layout, motion } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: layout.minTouch, minHeight: layout.minTouch,
        alignItems: 'center', justifyContent: 'center',
        opacity: disabled ? motion.disabledOpacity : pressed ? motion.pressedOpacity : 1,
      })}
    >
      <Ionicons name={icon} size={layout.iconSize} color={tone === 'onScanner' ? colors.text.onScanner : colors.text.link} />
    </Pressable>
  );
}
