import type { ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type ListRowProps = {
  title: string;
  subtitle: string;
  selection?: { selected: boolean; onPress: () => void; showCheck?: boolean };
} & (
  | { icon: keyof typeof Ionicons.glyphMap; leading?: never }
  | { icon?: never; leading: ReactNode }
);

export function ListRow({ title, subtitle, icon, leading, selection }: ListRowProps) {
  const { colors, layout, motion, radius, space, type } = useTheme();
  const surface: ViewStyle = {
    flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: layout.listRowHeight,
    backgroundColor: colors.bg.surface, borderRadius: radius.md, padding: space.sm,
    borderColor: selection?.selected ? colors.border.selected : colors.border.default,
    borderWidth: selection?.selected ? layout.selectedBorderWidth : StyleSheet.hairlineWidth,
  };
  const content = (
    <>
      {leading ?? (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: layout.listIconSize, height: layout.listIconSize, borderRadius: radius.sm,
            backgroundColor: colors.bg.highlight, alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Ionicons name={icon} size={layout.iconSize} color={colors.text.link} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[type.headline, { color: colors.text.primary }]}>{title}</Text>
        <Text style={[type.footnote, { color: colors.text.secondary }]}>{subtitle}</Text>
      </View>
      {selection?.selected && selection.showCheck ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons name="checkmark" size={layout.iconSize} color={colors.text.link} />
        </View>
      ) : null}
    </>
  );

  if (!selection) return <View style={surface}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`${title}. ${subtitle}`}
      accessibilityState={{ checked: selection.selected }}
      onPress={selection.onPress}
      style={({ pressed }) => [surface, pressed && { opacity: motion.pressedOpacity }]}
    >
      {content}
    </Pressable>
  );
}
