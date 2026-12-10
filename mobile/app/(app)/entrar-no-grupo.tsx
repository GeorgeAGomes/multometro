import { useLocalSearchParams, usePreventRemove, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { IconButton } from '../../src/components/IconButton';
import { InlineError } from '../../src/components/InlineError';
import { InviteQrScanner } from '../../src/components/InviteQrScanner';
import { TextField } from '../../src/components/TextField';
import {
  groupInviteError, isInviteCode, joinGroup, normalizeInviteCode, previewGroupInvite,
} from '../../src/features/groups/group-invites';
import { backend } from '../../src/lib/firebase';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function JoinGroupScreen() {
  const router = useRouter();
  const { code: initialCode } = useLocalSearchParams<{ code?: string }>();
  const { colors, layout, radius, space, type } = useTheme();
  const [code, setCode] = useState(typeof initialCode === 'string' ? normalizeInviteCode(initialCode).slice(0, 11) : '');
  const [preview, setPreview] = useState<{ code: string; name: string }>();
  const [userName, setUserName] = useState(backend?.auth.currentUser?.displayName?.slice(0, 80) ?? '');
  const [manualFocused, setManualFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [joinedGroupId, setJoinedGroupId] = useState<string>();
  const pending = useRef(false);
  const showScanner = !preview;

  usePreventRemove(busy && !joinedGroupId);
  useEffect(() => {
    if (joinedGroupId) {
      router.dismissTo({ pathname: '/inicio', params: { groupId: joinedGroupId, entrou: 'sim' } });
    }
  }, [joinedGroupId, router]);

  async function submit(scannedCode?: string) {
    if (pending.current || !backend) return;
    const currentCode = normalizeInviteCode(scannedCode ?? code);
    if (!preview && !isInviteCode(currentCode)) {
      setError('Digite o código completo do convite.');
      return;
    }
    if (preview && !userName.trim()) {
      setError('Informe como você quer aparecer no grupo.');
      return;
    }

    pending.current = true;
    Keyboard.dismiss();
    setManualFocused(false);
    setError('');
    setBusy(true);
    if (scannedCode) setCode(currentCode);
    try {
      if (preview) {
        const result = await joinGroup(backend.functions, preview.code, userName.trim());
        setJoinedGroupId(result.groupId);
      } else {
        const group = await previewGroupInvite(backend.functions, currentCode);
        setPreview({ code: currentCode, name: group.name });
      }
    } catch (failure) {
      setError(groupInviteError(failure));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: showScanner ? colors.bg.scanner : colors.bg.screen }}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
          flexGrow: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: layout.screenPadding }}>
            <IconButton
              icon="close-outline" label="Fechar" disabled={busy} tone={showScanner ? 'onScanner' : 'default'}
              onPress={() => router.dismissTo('/inicio')}
            />
            <Text accessibilityRole="header" style={[
              type.title2, { color: showScanner ? colors.text.onScanner : colors.text.primary, flex: 1 },
            ]}>
              Entrar num grupo
            </Text>
          </View>
          {showScanner ? (
            <>
              <InviteQrScanner
                initiallyEnabled={!initialCode} paused={busy || manualFocused}
                onRead={(scannedCode) => void submit(scannedCode)}
              />
              <SafeAreaView edges={['bottom']} style={{
                backgroundColor: colors.bg.screen, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
                paddingHorizontal: layout.screenPadding, paddingVertical: space.md, gap: space.sm,
              }}>
                <TextField
                  label="Ou digite o código" value={code} onChangeText={setCode} placeholder="ACAD-7K4P9M"
                  autoCapitalize="characters" autoCorrect={false} maxLength={11} editable={!busy}
                  onFocus={() => setManualFocused(true)} onBlur={() => setManualFocused(false)}
                  returnKeyType="go" onSubmitEditing={() => void submit()}
                />
                {error ? <InlineError message={error} /> : null}
                <Button label="Conferir convite" loading={busy} disabled={!backend} onPress={() => void submit()} />
              </SafeAreaView>
            </>
          ) : (
            <SafeAreaView edges={['bottom']} style={{ padding: layout.screenPadding }}>
              <Card>
                <Text accessibilityRole="header" style={[type.title3, { color: colors.text.primary }]}>{preview.name}</Text>
                <TextField
                  label="Seu nome no grupo" value={userName} onChangeText={setUserName}
                  autoCapitalize="words" maxLength={80} editable={!busy}
                  returnKeyType="go" onSubmitEditing={() => void submit()}
                />
                {error ? <InlineError message={error} /> : null}
                <Button
                  label="Entrar no grupo" loading={busy} disabled={!backend || !!joinedGroupId}
                  onPress={() => void submit()}
                />
                <Button
                  label="Alterar código" variant="link" disabled={busy}
                  onPress={() => {
                    setPreview(undefined);
                    setError('');
                  }}
                />
              </Card>
            </SafeAreaView>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
