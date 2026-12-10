import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../src/components/BrandMark';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { isInviteCode, normalizeInviteCode } from '../../src/features/groups/group-invites';
import { backend } from '../../src/lib/firebase';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function InviteLinkRoute() {
  const router = useRouter();
  const { code: input } = useLocalSearchParams<{ code?: string }>();
  const code = normalizeInviteCode(typeof input === 'string' ? input : '');
  const { colors, layout, space, type } = useTheme();
  const [signedIn, setSignedIn] = useState(!!backend?.auth.currentUser);

  useEffect(() => {
    if (backend) return onAuthStateChanged(backend.auth, (user) => setSignedIn(!!user));
  }, []);

  if (!isInviteCode(code)) return <Redirect href={signedIn ? '/entrar-no-grupo' : '/'} />;
  if (signedIn) return <Redirect href={{ pathname: '/entrar-no-grupo', params: { code } }} />;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{
        width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
        paddingHorizontal: layout.screenPadding, paddingVertical: space.md, gap: space.lg,
      }}>
        <BrandMark />
        <Card>
          <Text accessibilityRole="header" style={[type.title3, { color: colors.text.primary }]}>Você recebeu um convite</Text>
          <Text style={[type.callout, { color: colors.text.secondary }]}>
            Entre na sua conta para conferir o grupo e aceitar o convite.
          </Text>
          <Button label="Entrar na minha conta" onPress={() => router.push({ pathname: '/entrar', params: { modo: 'login' } })} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
