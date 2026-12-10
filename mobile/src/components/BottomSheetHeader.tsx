import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { IconButton } from './IconButton';

export function BottomSheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  const { colors, layout, radius, space, type } = useTheme();

  return (
    <View style={{ gap: space.xs }}>
      <View style={{ height: space.xxs, width: space.xxl, borderRadius: radius.pill, backgroundColor: colors.border.default, alignSelf: 'center' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: layout.minTouch }} />
        <Text accessibilityRole="header" style={[type.title3, { flex: 1, textAlign: 'center', color: colors.text.primary }]}>
          {title}
        </Text>
        <IconButton label="Fechar" icon="close-outline" onPress={onClose} />
      </View>
    </View>
  );
}
