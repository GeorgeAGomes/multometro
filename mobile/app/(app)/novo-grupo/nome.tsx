import { Redirect, useLocalSearchParams, usePreventRemove, useRouter } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../src/components/Button';
import { ChallengeSummary } from '../../../src/components/ChallengeSummary';
import { GroupWizardHeader } from '../../../src/components/GroupWizardHeader';
import { InlineError } from '../../../src/components/InlineError';
import { ListRow } from '../../../src/components/ListRow';
import { SegmentedControl } from '../../../src/components/SegmentedControl';
import { TextField } from '../../../src/components/TextField';
import { getChallengeSummary } from '../../../src/features/groups/challenge-summary';
import { createGroup } from '../../../src/features/groups/groups';
import { challengePresets, createChallengeFromPreset, type Challenge } from '../../../src/features/groups/presets';
import { backend } from '../../../src/lib/firebase';
import { useTheme } from '../../../src/theme/ThemeProvider';

const periods = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
] as const;

export default function NewGroupNameScreen() {
  const { preset } = useLocalSearchParams<{ preset?: string | string[] }>();
  const selected = challengePresets.find(({ id }) => id === preset);

  if (!selected) return <Redirect href="/novo-grupo" />;

  return <GroupForm key={selected.id} preset={selected} />;
}

function GroupForm({ preset }: { preset: typeof challengePresets[number] }) {
  const router = useRouter();
  const { layout, space } = useTheme();
  const user = backend?.auth.currentUser;
  const [name, setName] = useState(preset.id === 'custom' ? '' : preset.title);
  const [userName, setUserName] = useState(user?.displayName?.slice(0, 80) ?? '');
  const [stakes, setStakes] = useState<string>(preset.challenge.stakes);
  const [period, setPeriod] = useState<Challenge['periodKind']>(preset.challenge.periodKind);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createdId, setCreatedId] = useState<string>();
  const [error, setError] = useState('');
  const pending = useRef(false);
  const presetSubtitle = preset.id === 'gym' ? 'Quem fizer mais check-ins vence' : preset.subtitle;

  usePreventRemove(saving && !createdId, () => {});
  useEffect(() => {
    if (!createdId) return;
    router.dismissTo({
      pathname: '/inicio',
      params: { groupId: createdId, criado: 'sim' },
    });
  }, [createdId, router]);

  async function save() {
    if (pending.current || !backend || !user) return;
    setSubmitted(true);
    setError('');
    if (!name.trim() || !userName.trim()) return;

    pending.current = true;
    setSaving(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const challenge = {
        ...createChallengeFromPreset(preset, timezone),
        stakes: stakes.trim(),
        periodKind: period,
      };
      const group = await createGroup(backend.db, {
        name,
        creator: { uid: user.uid, userName, photoURL: user.photoURL },
        challenge,
      });
      setCreatedId(group.id);
    } catch (failure) {
      pending.current = false;
      setSaving(false);
      setError(failure instanceof FirebaseError && failure.code === 'permission-denied'
        ? 'O Firestore recusou a criação do grupo. Confira se as regras publicadas estão atualizadas.'
        : 'Não foi possível criar o grupo. Confira sua conexão e tente novamente.');
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{
          flex: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
          paddingHorizontal: layout.screenPadding,
        }}>
          <GroupWizardHeader step={2} disabled={saving} onBack={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/novo-grupo');
          }} />
          <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{
            paddingVertical: space.md, gap: space.md,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
              <View style={{ flex: 1 }}>
                <ListRow title={preset.title} subtitle={presetSubtitle} icon={preset.icon} />
              </View>
              <Button label="Ajustar" variant="link" disabled onPress={() => {}} />
            </View>
            <TextField
              label="Nome do grupo" value={name} onChangeText={setName} maxLength={80} editable={!saving}
              error={submitted && !name.trim() ? 'Informe o nome do grupo.' : undefined}
            />
            <TextField
              label="Seu nome no grupo" value={userName} onChangeText={setUserName} maxLength={80}
              autoCapitalize="words" editable={!saving}
              error={submitted && !userName.trim() ? 'Informe como você quer aparecer no grupo.' : undefined}
            />
            <TextField
              label="O combinado" value={stakes} onChangeText={setStakes} maxLength={120} editable={!saving}
              placeholder="Ex. Quem for menos paga o açaí" multiline
            />
            <SegmentedControl options={periods} value={period} onChange={setPeriod} disabled={saving} />
            <ChallengeSummary text={getChallengeSummary({ preset: preset.id, periodKind: period, stakes })} />
            {error ? <InlineError message={error} /> : null}
          </ScrollView>

          <View style={{ paddingVertical: space.sm }}>
            <Button label="Criar grupo" loading={saving} disabled={!user} onPress={() => void save()} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
