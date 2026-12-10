import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { IconButton } from '../../src/components/IconButton';
import { InlineError } from '../../src/components/InlineError';
import { authErrorMessage } from '../../src/features/auth/auth';
import { backend } from '../../src/lib/firebase';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function ProfileRoute() {
  const router = useRouter();
  const { colors, layout, space, type } = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function leave() {
    if (!backend || busy) return;
    setBusy(true);
    setError('');
    try {
      await signOut(backend.auth);
    } catch (failure) {
      setError(authErrorMessage(failure, 'sair'));
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{
        width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
        paddingHorizontal: layout.screenPadding, paddingVertical: space.md, gap: space.md,
      }}>
        <IconButton icon="chevron-back" label="Voltar" disabled={busy} onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/inicio');
        }} />
        <Text accessibilityRole="header" style={[type.title1, { color: colors.text.primary }]}>Perfil</Text>
        <Card>
          <Text style={[type.body, { color: colors.text.secondary }]}>{backend?.auth.currentUser?.email}</Text>
          {error ? <InlineError message={error} /> : null}
          <Button label="Sair da conta" variant="secondary" loading={busy} onPress={() => void leave()} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
