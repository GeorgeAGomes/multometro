import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type AvatarProps = { name: string; photoURL?: string | null; kind?: 'person' | 'group'; compact?: boolean };

export function Avatar({ name, photoURL, kind = 'person', compact = false }: AvatarProps) {
  const { colors, layout, radius, type } = useTheme();
  const [failedURL, setFailedURL] = useState<string>();
  const size = compact ? layout.compactAvatarSize : layout.avatarSize;
  const initial = Array.from(name.trim())[0]?.toLocaleUpperCase('pt-BR') || '•';

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size, height: size, borderRadius: kind === 'group' ? radius.sm : radius.pill,
        overflow: 'hidden', backgroundColor: colors.bg.highlight, alignItems: 'center', justifyContent: 'center',
      }}
    >
      {photoURL && photoURL !== failedURL ? (
        <Image source={{ uri: photoURL }} style={{ width: size, height: size }} onError={() => setFailedURL(photoURL)} />
      ) : (
        <Text allowFontScaling={false} style={[compact ? type.label : type.headline, { color: colors.text.link }]}>{initial}</Text>
      )}
    </View>
  );
}
