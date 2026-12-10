import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Avatar } from './Avatar';

export function GroupSwitcher({ name, subtitle, onPress }: {
  name: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { colors, layout, motion, space, type } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${subtitle}. Trocar de grupo`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.xs,
        minHeight: layout.minTouch, opacity: pressed ? motion.pressedOpacity : 1,
      })}
    >
      <Avatar kind="group" name={name} />
      <View style={{ flex: 1 }}>
        <Text style={[type.title3, { color: colors.text.primary }]}>{name}</Text>
        <Text style={[type.footnote, { color: colors.text.secondary }]}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-down" size={layout.iconSize} color={colors.text.link} />
    </Pressable>
  );
}
