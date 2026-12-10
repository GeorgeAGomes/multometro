import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function Card({ children }: PropsWithChildren) {
  const { colors, radius, space } = useTheme();
  return (
    <View style={{
      backgroundColor: colors.bg.surface, borderColor: colors.border.default, borderWidth: StyleSheet.hairlineWidth,
      borderRadius: radius.lg, padding: space.md, gap: space.sm,
    }}>
      {children}
    </View>
  );
}
