import { View, type DimensionValue } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function Skeleton({ width = '100%', height }: { width?: DimensionValue; height?: number }) {
  const { colors, radius, space } = useTheme();
  return (
    <View
      accessible={false}
      style={{ width, height: height ?? space.md, borderRadius: radius.sm, backgroundColor: colors.bg.sunken }}
    />
  );
}
