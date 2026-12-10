import { useLocalSearchParams, useRouter } from 'expo-router';
import { onSnapshot } from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { EmptyState } from '../../src/components/EmptyState';
import { GroupSwitcher } from '../../src/components/GroupSwitcher';
import { GroupSwitcherSheet } from '../../src/components/GroupSwitcherSheet';
import { IconButton } from '../../src/components/IconButton';
import { InlineError } from '../../src/components/InlineError';
import { Skeleton } from '../../src/components/Skeleton';
import { selectActiveGroup, type GroupListItem } from '../../src/features/groups/active-group';
import { groupsForMember } from '../../src/features/groups/groups';
import { challengePresets } from '../../src/features/groups/presets';
import { ensureUserProfile, saveLastGroupId } from '../../src/features/profile/user-profile';
import { backend } from '../../src/lib/firebase';
import { useTheme } from '../../src/theme/ThemeProvider';

type GroupList = { status: 'loading' | 'error' } | { status: 'ready'; groups: GroupListItem[]; fromCache: boolean };

export default function HomeRoute() {
  const router = useRouter();
  const { groupId, criado, entrou } = useLocalSearchParams<{ groupId?: string; criado?: string; entrou?: string }>();
  const [requestedGroupId, setRequestedGroupId] = useState<string>();
  const lastOpenedFromFlow = useRef<string | undefined>(undefined);
  const { colors, layout, motion, space, type } = useTheme();
  const user = backend?.auth.currentUser;
  const uid = user?.uid;
  const [groupList, setGroupList] = useState<GroupList>({ status: 'loading' });
  const [groupsAttempt, setGroupsAttempt] = useState(0);
  const [profileStatus, setProfileStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [lastGroupId, setLastGroupId] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [selectionError, setSelectionError] = useState('');
  const lastSave = useRef(0);
  const [profileAttempt, setProfileAttempt] = useState(0);

  useEffect(() => {
    if (criado !== 'sim' && entrou !== 'sim') {
      lastOpenedFromFlow.current = undefined;
      return;
    }
    if (typeof groupId !== 'string' || !/^[A-Za-z0-9]{20}$/.test(groupId)) return;
    if (lastOpenedFromFlow.current === groupId) return;

    lastOpenedFromFlow.current = groupId;
    setRequestedGroupId(groupId);
    router.setParams({ groupId: undefined, criado: undefined, entrou: undefined });
    if (criado === 'sim') router.push({ pathname: '/convidar/[groupId]', params: { groupId } });
  }, [criado, entrou, groupId, router]);

  useEffect(() => {
    if (!backend || !uid) return;
    setGroupList({ status: 'loading' });

    return onSnapshot(groupsForMember(backend.db, uid), { includeMetadataChanges: true }, (snapshot) => {
      setGroupList({
        status: 'ready',
        fromCache: snapshot.metadata.fromCache,
        groups: snapshot.docs.map((document) => ({ id: document.id, data: document.data() })),
      });
    }, () => setGroupList({ status: 'error' }));
  }, [uid, groupsAttempt]);

  useEffect(() => {
    if (!backend || !user) return;

    let active = true;
    setProfileStatus('loading');
    void ensureUserProfile(backend.db, user).then(
      (savedGroupId) => {
        if (!active) return;
        setLastGroupId(savedGroupId);
        setProfileStatus('ready');
      },
      () => { if (active) setProfileStatus('error'); },
    );
    return () => { active = false; };
  }, [user, profileAttempt]);

  const rememberGroup = useCallback((id: string) => {
    if (!backend || !uid) return;
    const attempt = ++lastSave.current;
    setLastGroupId(id);
    setSelectionError('');
    void saveLastGroupId(backend.db, uid, id).catch(() => {
      if (attempt === lastSave.current) {
        setSelectionError('Não foi possível salvar o grupo escolhido. Tente novamente.');
      }
    });
  }, [uid]);

  const groups = groupList.status === 'ready' ? groupList.groups : [];
  const requested = groups.find(({ id }) => id === requestedGroupId);
  const activeGroup = requested ?? selectActiveGroup(groups, lastGroupId);
  const activeId = activeGroup?.id;
  const waitingForProfile = groups.length > 0 && profileStatus === 'loading';
  const confirmedGroups = groupList.status === 'ready' && !groupList.fromCache;

  useEffect(() => {
    if (profileStatus !== 'ready' || !activeId) return;
    if (activeId === requestedGroupId) setRequestedGroupId(undefined);
    if (activeId !== lastGroupId && (activeId === requestedGroupId || confirmedGroups)) rememberGroup(activeId);
  }, [activeId, confirmedGroups, lastGroupId, profileStatus, rememberGroup, requestedGroupId]);

  function openCreation() {
    setSwitcherOpen(false);
    router.push('/novo-grupo');
  }

  function openJoin() {
    setSwitcherOpen(false);
    router.push('/entrar-no-grupo');
  }

  function selectGroup(id: string) {
    setSwitcherOpen(false);
    setRequestedGroupId(undefined);
    if (id !== lastGroupId || selectionError) rememberGroup(id);
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{
        width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
        paddingHorizontal: layout.screenPadding, paddingVertical: space.md, gap: space.lg,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          {activeGroup && !waitingForProfile ? (
            <>
              <GroupSwitcher
                name={activeGroup.data.name} subtitle={groupSubtitle(activeGroup)}
                onPress={() => setSwitcherOpen(true)}
              />
              <IconButton
                icon="person-add-outline" label="Convidar"
                onPress={() => router.push({ pathname: '/convidar/[groupId]', params: { groupId: activeGroup.id } })}
              />
            </>
          ) : (
            <Text accessibilityRole="header" style={[type.title2, { color: colors.text.primary, flex: 1 }]}>
              Challenge Club
            </Text>
          )}
          <Pressable
            accessibilityRole="button" accessibilityLabel="Abrir perfil"
            onPress={() => router.push('/perfil')}
            style={({ pressed }) => ({
              alignItems: 'center', justifyContent: 'center', minWidth: layout.minTouch, minHeight: layout.minTouch,
              opacity: pressed ? motion.pressedOpacity : 1,
            })}
          >
            <Avatar name={user?.displayName || user?.email || 'Perfil'} photoURL={user?.photoURL} />
          </Pressable>
        </View>

        {(groupList.status === 'loading' || waitingForProfile) ? (
          <Card>
            <View accessible accessibilityLabel="Carregando grupos" accessibilityState={{ busy: true }} style={{ gap: space.sm }}>
              <Skeleton width="70%" height={space.xl} />
              <Skeleton width="90%" />
              <Skeleton width="55%" />
            </View>
          </Card>
        ) : null}
        {groupList.status === 'error' ? (
          <Card>
            <InlineError message="Não foi possível carregar seus grupos. Tente novamente." />
            <Button label="Tentar novamente" onPress={() => setGroupsAttempt((attempt) => attempt + 1)} />
          </Card>
        ) : null}
        {groupList.status === 'ready' && groupList.groups.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="Você ainda não está em nenhum grupo"
            message="Cada grupo é um desafio: academia, atrasos, leitura. Crie o seu ou entre com o código de um amigo."
            primaryAction={{ label: 'Criar grupo', icon: 'add-outline', onPress: openCreation }}
            secondaryAction={{ label: 'Entrar num grupo', icon: 'qr-code-outline', onPress: openJoin }}
          />
        ) : null}
        {activeGroup && !waitingForProfile ? (
          <Card>
            <Text accessibilityRole="header" style={[type.title3, { color: colors.text.primary }]}>Desafio do grupo</Text>
            <Text style={[type.body, { color: colors.text.primary }]}>{presetTitle(activeGroup)}</Text>
            <Text style={[type.callout, { color: colors.text.secondary }]}>
              {activeGroup.data.challenge.periodKind === 'week' ? 'Período semanal' : 'Período mensal'}
            </Text>
            {activeGroup.data.challenge.stakes ? (
              <Text style={[type.callout, { color: colors.text.secondary }]}>{activeGroup.data.challenge.stakes}</Text>
            ) : null}
          </Card>
        ) : null}
        {selectionError && activeId ? (
          <Card>
            <InlineError message={selectionError} />
            <Button label="Tentar salvar novamente" variant="secondary" onPress={() => rememberGroup(activeId)} />
          </Card>
        ) : null}
        {profileStatus === 'error' ? (
          <Card>
            <InlineError message="Não foi possível preparar seu perfil." />
            <Button label="Tentar preparar perfil novamente" variant="secondary" onPress={() => setProfileAttempt((attempt) => attempt + 1)} />
          </Card>
        ) : null}
      </ScrollView>
      {activeGroup ? (
        <GroupSwitcherSheet
          visible={switcherOpen}
          groups={groups.map((group) => ({ id: group.id, name: group.data.name, subtitle: groupSubtitle(group) }))}
          activeId={activeGroup.id} onClose={() => setSwitcherOpen(false)}
          onSelect={selectGroup} onCreate={openCreation} onJoin={openJoin}
        />
      ) : null}
    </SafeAreaView>
  );
}


function presetTitle({ data }: GroupListItem) {
  return challengePresets.find(({ id }) => id === data.challenge.preset)?.title ?? 'Desafio do grupo';
}

function groupSubtitle(group: GroupListItem) {
  const count = group.data.memberIDs.length;
  return `${count} ${count === 1 ? 'membro' : 'membros'} · ${presetTitle(group)}`;
}
