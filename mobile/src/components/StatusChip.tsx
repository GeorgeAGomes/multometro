import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { SemanticColors } from '../theme/tokens';

export function StatusChip({ label, tone = 'neutral' }: { label: string; tone?: keyof SemanticColors['status'] }) {
  const { colors, radius, space, type } = useTheme();
  const { bg, fg } = colors.status[tone];
  return (
    <View style={{ alignSelf: 'flex-start', maxWidth: '100%', backgroundColor: bg, borderRadius: radius.pill, paddingVertical: space.xxs, paddingHorizontal: space.sm }}>
      <Text style={[type.footnote, { color: fg, fontWeight: type.label.fontWeight }]}>{label}</Text>
    </View>
  );
}
