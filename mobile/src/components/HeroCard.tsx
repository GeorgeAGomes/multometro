import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function HeroCard({ title, description }: { title: string; description: string }) {
  const { colors, radius, space, type } = useTheme();

  return (
    <View style={{ backgroundColor: colors.bg.brand, borderRadius: radius.lg, padding: space.xl, gap: space.sm }}>
      <Text accessibilityRole="header" style={[type.display, { color: colors.text.onBrand }]}>{title}</Text>
      <Text style={[type.callout, { color: colors.text.onBrandMuted }]}>{description}</Text>
    </View>
  );
}
