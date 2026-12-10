import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { IconButton } from '../../src/components/IconButton';
import { InlineError } from '../../src/components/InlineError';
import { PasswordField } from '../../src/components/PasswordField';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { TextField } from '../../src/components/TextField';
import { authenticate, authErrorMessage, resetPassword, validateCredentials, validateEmail } from '../../src/features/auth/auth';
import { backend } from '../../src/lib/firebase';
import { useTheme } from '../../src/theme/ThemeProvider';

const modes = [
  { value: 'login', label: 'Entrar' },
  { value: 'cadastro', label: 'Criar conta' },
] as const;

export default function AccountScreen() {
  const router = useRouter();
  const { modo } = useLocalSearchParams<{ modo?: string | string[] }>();
  const mode = modo === 'cadastro' ? 'cadastro' : 'login';
  const { colors, layout, space, type } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [recovering, setRecovering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const registering = mode === 'cadastro';
  const title = recovering ? 'Recuperar senha' : registering ? 'Criar conta' : 'Entrar';
  const submitLabel = recovering ? 'Enviar link' : registering ? 'Criar minha conta' : 'Entrar no Challenge Club';

  function clearFormFeedback() {
    setPassword('');
    setConfirmation('');
    setError('');
    setResetSent(false);
  }

  async function submit() {
    if (busy || !backend) return;

    const validation = recovering ? validateEmail(email) : validateCredentials(mode, email, password, confirmation);
    if (validation) {
      setError(validation);
      setResetSent(false);
      return;
    }

    setBusy(true);
    setError('');
    setResetSent(false);
    try {
      if (recovering) {
        await resetPassword(backend.auth, email);
        setResetSent(true);
      } else {
        await authenticate(backend.auth, mode, email, password);
      }
    } catch (failure) {
      setError(authErrorMessage(failure, recovering ? 'recuperar' : mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
          flexGrow: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
          paddingHorizontal: layout.screenPadding, paddingBottom: space.md,
        }}>
          <View style={{ gap: space.md }}>
            <IconButton icon="chevron-back" label="Voltar" disabled={busy} onPress={() => {
              if (recovering) {
                setRecovering(false);
                clearFormFeedback();
              } else if (router.canGoBack()) router.back();
              else router.replace('/');
            }} />
            <Text accessibilityRole="header" style={[type.title1, { color: colors.text.primary }]}>{title}</Text>
            {recovering ? null : (
              <SegmentedControl options={modes} value={mode} disabled={busy} onChange={(nextMode) => {
                if (nextMode === mode) return;
                clearFormFeedback();
                router.setParams({ modo: nextMode });
              }} />
            )}
            <Card>
              {recovering ? (
                <Text style={[type.callout, { color: colors.text.secondary }]}>
                  Informe o e-mail da sua conta para receber um link de recuperação.
                </Text>
              ) : null}
              <TextField
                label="E-mail" value={email} onChangeText={(value) => {
                  setEmail(value);
                  setResetSent(false);
                }}
                placeholder="voce@exemplo.com" editable={!busy}
                autoComplete="email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address"
                onSubmitEditing={recovering ? () => void submit() : undefined}
              />
              {recovering ? null : (
                <PasswordField
                  key={mode} label="Senha" value={password} onChangeText={setPassword} editable={!busy}
                  autoComplete={registering ? 'new-password' : 'current-password'}
                  placeholder={registering ? 'Pelo menos 6 caracteres' : undefined}
                  onSubmitEditing={registering ? undefined : () => void submit()}
                />
              )}
              {registering && !recovering ? (
                <PasswordField
                  label="Confirmar senha" value={confirmation} onChangeText={setConfirmation}
                  editable={!busy} autoComplete="new-password" onSubmitEditing={() => void submit()}
                />
              ) : null}
              {!recovering && !registering ? (
                <View style={{ alignItems: 'flex-start' }}>
                  <Button
                    label="Esqueci minha senha" variant="link" disabled={busy}
                    onPress={() => {
                      clearFormFeedback();
                      setRecovering(true);
                    }}
                  />
                </View>
              ) : null}
              {!backend ? <InlineError message="O Firebase ainda não foi configurado neste app." /> : null}
              {error ? <InlineError message={error} /> : null}
              {resetSent ? (
                <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[type.callout, { color: colors.text.primary }]}>
                  Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha.
                </Text>
              ) : null}
            </Card>
          </View>
          <View style={{ marginTop: 'auto', paddingTop: space.xl }}>
            <Button label={submitLabel} disabled={!backend} loading={busy} onPress={() => void submit()} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
