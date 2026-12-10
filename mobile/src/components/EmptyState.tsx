import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { Card } from './Card';

type Action = Pick<ComponentProps<typeof Button>, 'label' | 'onPress' | 'icon' | 'disabled'>;

export function EmptyState({ title, message, icon, primaryAction, secondaryAction }: {
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
  primaryAction?: Action;
  secondaryAction?: Action;
}) {
  const { colors, layout, radius, type } = useTheme();
  return (
    <Card>
      {icon ? (
        <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{
          width: layout.emptyIconTile, height: layout.emptyIconTile, borderRadius: radius.md,
          backgroundColor: colors.bg.highlight, alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name={icon} size={layout.emptyIconSize} color={colors.text.link} />
        </View>
      ) : null}
      <Text accessibilityRole="header" style={[type.title3, { color: colors.text.primary }]}>{title}</Text>
      <Text style={[type.callout, { color: colors.text.secondary }]}>{message}</Text>
      {primaryAction ? <Button {...primaryAction} /> : null}
      {secondaryAction ? <Button {...secondaryAction} variant="secondary" /> : null}
    </Card>
  );
}
