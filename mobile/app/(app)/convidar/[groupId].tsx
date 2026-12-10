import { setStringAsync } from 'expo-clipboard';
import { createURL } from 'expo-linking';
import { Redirect, useLocalSearchParams, usePreventRemove, useRouter } from 'expo-router';
import { onSnapshot } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Alert, Platform, ScrollView, Share, Text, View } from 'react-native';
import { BottomSheet } from '../../../src/components/BottomSheet';
import { BottomSheetHeader } from '../../../src/components/BottomSheetHeader';
import { Button } from '../../../src/components/Button';
import { InlineError } from '../../../src/components/InlineError';
import { QRCard } from '../../../src/components/QRCard';
import { inviteLinkPath, isInviteCode, renewGroupInvite } from '../../../src/features/groups/group-invites';
import { groupById, type Group } from '../../../src/features/groups/groups';
import { backend } from '../../../src/lib/firebase';
import { useTheme } from '../../../src/theme/ThemeProvider';

export default function InviteRoute() {
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();

  if (typeof groupId !== 'string' || !/^[A-Za-z0-9]{20}$/.test(groupId)) return <Redirect href="/inicio" />;

  return <InviteScreen key={groupId} groupId={groupId} />;
}

function InviteScreen({ groupId }: { groupId: string }) {
  const router = useRouter();
  const { colors, space, type } = useTheme();
  const [visible, setVisible] = useState(true);
  const [group, setGroup] = useState<Group | null>();
  const [attempt, setAttempt] = useState(0);
  const [renewing, setRenewing] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [error, setError] = useState('');
  const renewalPending = useRef(false);
  const code = group?.inviteCode && isInviteCode(group.inviteCode) ? group.inviteCode : null;
  const link = code ? createURL(inviteLinkPath(code)) : null;
  const canRenew = !!group && group.status === 'active' && group.adminID === backend?.auth.currentUser?.uid;
  const close = () => setVisible(false);

  usePreventRemove(visible, close);
  useEffect(() => {
    if (!backend) {
      setGroup(null);
      return;
    }
    setGroup(undefined);
    return onSnapshot(groupById(backend.db, groupId), (snapshot) => setGroup(snapshot.data() ?? null), () => setGroup(null));
  }, [groupId, attempt]);

  async function copy() {
    if (!code || renewing) return;
    setError('');
    try {
      if (!await setStringAsync(code)) throw new Error('Clipboard unavailable');
      setCopiedCode(code);
      AccessibilityInfo.announceForAccessibility('Código copiado.');
    } catch {
      setError('Não foi possível copiar o código. Tente novamente.');
    }
  }

  async function share() {
    if (!link || !group || renewing) return;
    setError('');
    try {
      const message = `Entre em ${group.name} no Challenge Club`;
      await Share.share(Platform.OS === 'ios' ? { message, url: link } : { message: `${message}:\n${link}` });
    } catch {
      setError('Não foi possível compartilhar o link. Tente novamente.');
    }
  }

  async function renew() {
    if (!backend || !canRenew || renewalPending.current) return;
    renewalPending.current = true;
    setRenewing(true);
    setError('');
    try {
      const result = await renewGroupInvite(backend.functions, groupId, code);
      setGroup((current) => current && current.inviteCode === code
        ? { ...current, inviteCode: result.code }
        : current);
    } catch {
      setError('Não foi possível gerar um código. Tente novamente.');
    } finally {
      renewalPending.current = false;
      setRenewing(false);
    }
  }

  function requestRenewal() {
    if (!code) {
      void renew();
      return;
    }
    Alert.alert('Gerar novo código?', 'O código e o link atuais deixarão de funcionar.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Gerar novo código', onPress: () => void renew() },
    ]);
  }

  return (
    <BottomSheet embedded visible={visible} onClose={close} onDismiss={() => router.dismissTo('/inicio')}>
      <BottomSheetHeader title="Convidar" onClose={close} />
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: space.md, paddingBottom: space.sm }}>
        {group === undefined ? (
          <ActivityIndicator accessibilityLabel="Carregando grupo" color={colors.text.link} />
        ) : group === null ? (
          <>
            <InlineError message="Não foi possível abrir o grupo. Tente novamente." />
            <Button label="Tentar novamente" onPress={() => setAttempt((previous) => previous + 1)} />
          </>
        ) : (
          <>
            <View style={{ gap: space.xxs }}>
              <Text accessibilityRole="header" style={[type.title3, { color: colors.text.primary, textAlign: 'center' }]}>
                Entrar em {group.name}
              </Text>
              {link && group.status === 'active' ? (
                <Text style={[type.footnote, { color: colors.text.secondary, textAlign: 'center' }]}>
                  Compartilhe o link ou mostre o QR de convite.
                </Text>
              ) : null}
            </View>

            {group.status === 'ended' ? (
              <Text style={[type.callout, { color: colors.text.secondary, textAlign: 'center' }]}>
                Este grupo foi encerrado e não aceita convites.
              </Text>
            ) : link ? (
              <>
                <QRCard value={link} label={`QR de convite para ${group.name}`} />
                <View style={{ gap: space.xxs }}>
                  <Text style={[type.footnote, { color: colors.text.secondary, textAlign: 'center' }]}>Ou digite o código</Text>
                  <Text selectable style={[
                    type.inviteCode,
                    { color: colors.text.primary, textAlign: 'center', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
                  ]}>
                    {code}
                  </Text>
                </View>
                <Button label="Compartilhar link" icon="share-outline" disabled={renewing} onPress={() => void share()} />
                <Button
                  label={copiedCode === code ? 'Código copiado' : 'Copiar código'}
                  variant="secondary" icon={copiedCode === code ? 'checkmark' : 'copy-outline'}
                  disabled={renewing} onPress={() => void copy()}
                />
              </>
            ) : (
              <Text style={[type.callout, { color: colors.text.secondary, textAlign: 'center' }]}>
                {canRenew ? 'Este grupo ainda não tem um código de convite.' : 'Peça ao administrador para gerar um código de convite.'}
              </Text>
            )}
            <Button label="Ir para o grupo" variant="secondary" onPress={close} />
            {canRenew ? (
              <Button
                label={code ? 'Gerar novo código' : 'Gerar código'} variant={code ? 'link' : 'primary'}
                loading={renewing} onPress={requestRenewal}
              />
            ) : null}
            {error ? <InlineError message={error} /> : null}
          </>
        )}
        {!group ? <Button label="Voltar ao grupo" variant="secondary" onPress={close} /> : null}
      </ScrollView>
    </BottomSheet>
  );
}
