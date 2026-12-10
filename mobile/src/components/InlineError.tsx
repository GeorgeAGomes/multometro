import { Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function InlineError({ message }: { message: string }) {
  const { colors, type } = useTheme();
  return (
    <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[type.label, { color: colors.text.danger }]}>
      {message}
    </Text>
  );
}
