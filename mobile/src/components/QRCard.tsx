import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { encodeQrCode } from '../lib/qr-code';
import { useTheme } from '../theme/ThemeProvider';

export function QRCard({ value, label }: { value: string; label: string }) {
  const { colors, layout, radius, space } = useTheme();
  const qr = useMemo(() => encodeQrCode(value), [value]);

  return (
    <View
      accessible accessibilityRole="image" accessibilityLabel={label}
      style={{
        width: layout.inviteQrCardWidth, maxWidth: '100%', alignSelf: 'center',
        backgroundColor: colors.qr.background, borderRadius: radius.lg,
        borderColor: colors.border.default, borderWidth: StyleSheet.hairlineWidth, padding: space.xxs,
      }}
    >
      <View style={{ aspectRatio: 1 }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${qr.size} ${qr.size}`}>
          <Rect width={qr.size} height={qr.size} fill={colors.qr.background} />
          <Path d={qr.path} fill={colors.qr.foreground} />
        </Svg>
      </View>
    </View>
  );
}
