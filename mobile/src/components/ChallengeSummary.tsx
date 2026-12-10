import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function ChallengeSummary({ text }: { text: string }) {
  const { colors, radius, space, type } = useTheme();

  return (
    <View style={{ backgroundColor: colors.bg.highlight, borderRadius: radius.md, padding: space.md }}>
      <Text style={[type.callout, { color: colors.text.primary }]}>
        <Text style={{ fontWeight: type.label.fontWeight }}>Em resumo: </Text>
        {text}
      </Text>
    </View>
  );
}
