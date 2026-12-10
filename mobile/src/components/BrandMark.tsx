import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function BrandMark() {
  const { colors, layout, radius, space, type } = useTheme();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          width: layout.brandIconSize, height: layout.brandIconSize, borderRadius: radius.sm,
          backgroundColor: colors.bg.accent, alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Ionicons name="trophy-outline" size={layout.iconSize} color={colors.text.onAccent} />
      </View>
      <Text style={[type.title2, { color: colors.text.primary, flexShrink: 1 }]}>Challenge Club</Text>
    </View>
  );
}
