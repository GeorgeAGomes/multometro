import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, beforeEach, test } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, serverTimestamp, setDoc, Timestamp, updateDoc,
} from 'firebase/firestore';
import { selectActiveGroup } from '../src/features/groups/active-group.ts';
import { createGroup, groupById, groupsForMember } from '../src/features/groups/groups.ts';
import { challengePresets, createChallengeFromPreset } from '../src/features/groups/presets.ts';
import { ensureUserProfile, saveLastGroupId } from '../src/features/profile/user-profile.ts';

const projectId = 'demo-challenge-club-rules';
const admin = 'admin';
const member = 'member';
const guest = 'guest';
const groupId = 'ABCDEFGHIJKLMNOPQRST';
const timezone = 'America/Sao_Paulo';
const challenge = createChallengeFromPreset(challengePresets[0], timezone);
let environment;

function groupMember(userName) {
  return { userName, photoURL: null, joinedAt: serverTimestamp() };
}

function groupDocument(owner = admin) {
  return {
    name: 'Turma do café', adminID: owner, memberIDs: [owner], members: { [owner]: groupMember('Ana') },
    createdAt: serverTimestamp(), inviteCode: null, status: 'active', currentPeriodId: null, challenge,
  };
}

function dbFor(uid) {
  return uid ? environment.authenticatedContext(uid).firestore() : environment.unauthenticatedContext().firestore();
}

async function seedGroup() {
  // Future invitation functions add members using trusted server credentials.
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'groups', groupId), {
      ...groupDocument(),
      memberIDs: [admin, member],
      members: { [admin]: groupMember('Ana'), [member]: groupMember('Bruno') },
    });
  });
}

before(async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Execute a suíte com o emulador do Firestore.');
  environment = await initializeTestEnvironment({
    projectId,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') },
  });
});

beforeEach(async () => {
  await environment.clearFirestore();
});

after(async () => {
  await environment?.cleanup();
});

test('cria grupos com os nove presets e consulta os dados pelo conversor', async () => {
  const db = dbFor(admin);
  for (const preset of challengePresets) {
    const config = createChallengeFromPreset(preset, timezone);
    const ref = await assertSucceeds(createGroup(db, {
      name: ' Turma do café ', creator: { uid: admin, userName: ' Ana ', photoURL: null }, challenge: config,
    }));
    const saved = (await assertSucceeds(getDoc(ref))).data();
    assert.equal(saved.name, 'Turma do café');
    assert.equal(saved.adminID, admin);
    assert.deepEqual(saved.memberIDs, [admin]);
    assert.equal(saved.members[admin].userName, 'Ana');
    assert.ok(saved.createdAt instanceof Timestamp);
    assert.ok(saved.members[admin].joinedAt.isEqual(saved.createdAt));
    assert.deepEqual(saved.challenge, config);
    assert.equal(saved.inviteCode, null);
    assert.equal(saved.currentPeriodId, null);
  }
});

test('a lista de uma conta nova recebe o primeiro grupo após a criação', { timeout: 10_000 }, async () => {
  const db = dbFor(guest);
  const query = groupsForMember(db, guest);
  assert.equal((await assertSucceeds(getDocs(query))).size, 0);

  let unsubscribe;
  const observed = new Promise((resolve, reject) => {
    unsubscribe = onSnapshot(query, (snapshot) => {
      if (!snapshot.empty) resolve(snapshot.docs.map((group) => ({ id: group.id, name: group.data().name })));
    }, reject);
  });

  try {
    const [ref, groups] = await Promise.all([
      createGroup(db, {
        name: 'Primeiro grupo', creator: { uid: guest, userName: 'Bruno', photoURL: null }, challenge,
      }),
      observed,
    ]);
    assert.deepEqual(groups, [{ id: ref.id, name: 'Primeiro grupo' }]);
  } finally {
    unsubscribe?.();
  }
});

test('salva o período e o combinado editados e permite abrir o grupo recém-criado', async () => {
  const db = dbFor(admin);
  const configuredChallenge = { ...challenge, periodKind: 'week', stakes: 'Quem for menos paga o café' };
  const ref = await assertSucceeds(createGroup(db, {
    name: 'Academia da turma',
    creator: { uid: admin, userName: 'Ana', photoURL: null },
    challenge: configuredChallenge,
  }));
  const saved = await assertSucceeds(getDoc(groupById(db, ref.id)));
  assert.deepEqual(saved.data().challenge, configuredChallenge);
  await assertFails(getDoc(groupById(dbFor(guest), ref.id)));
});

test('recusa criação sem login, em nome de outro admin ou com membros extras', async () => {
  await assertFails(setDoc(doc(dbFor(), 'groups', groupId), groupDocument()));
  const ref = doc(dbFor(guest), 'groups', groupId);
  await assertFails(setDoc(ref, groupDocument()));
  await assertFails(setDoc(ref, {
    ...groupDocument(guest), memberIDs: [guest, admin],
    members: { [guest]: groupMember('Convidado'), [admin]: groupMember('Ana') },
  }));
});

test('recusa configuração inválida, convite definido pelo cliente e timestamps locais', async () => {
  const ref = doc(dbFor(admin), 'groups', groupId);
  await assertFails(setDoc(ref, { ...groupDocument(), challenge: { ...challenge, dailyLimit: 0 } }));
  await assertFails(setDoc(ref, { ...groupDocument(), challenge: { ...challenge, countedWeekdays: [1, 1] } }));
  await assertFails(setDoc(ref, { ...groupDocument(), inviteCode: 'ACAD-1234' }));
  await assertFails(setDoc(ref, { ...groupDocument(), createdAt: Timestamp.fromMillis(1) }));
});

test('permite leitura e listagem ao administrador e ao membro, e bloqueia terceiros', async () => {
  await seedGroup();

  for (const uid of [admin, member]) {
    const db = dbFor(uid);
    assert.equal((await assertSucceeds(getDoc(doc(db, 'groups', groupId)))).id, groupId);
    const snapshot = await assertSucceeds(getDocs(groupsForMember(db, uid)));
    assert.deepEqual(snapshot.docs.map((group) => group.id), [groupId]);
  }
  await assertFails(getDoc(doc(dbFor(guest), 'groups', groupId)));
  await assertFails(getDoc(doc(dbFor(), 'groups', groupId)));
  assert.equal((await assertSucceeds(getDocs(groupsForMember(dbFor(guest), guest)))).size, 0);
  await assertFails(getDocs(groupsForMember(dbFor(guest), admin)));
  await assertFails(getDocs(collection(dbFor(admin), 'groups')));
});

test('conhecer o ID interno não permite entrar nem alterar o grupo pelo cliente', async () => {
  await seedGroup();
  await assertFails(updateDoc(doc(dbFor(guest), 'groups', groupId), {
    memberIDs: [admin, member, guest],
  }));
  await assertFails(updateDoc(doc(dbFor(member), 'groups', groupId), { adminID: member }));
  await assertFails(updateDoc(doc(dbFor(admin), 'groups', groupId), { name: 'Outro nome' }));
  await assertFails(deleteDoc(doc(dbFor(admin), 'groups', groupId)));
});

test('remove o acesso de cliente à coleção antiga de teste', async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'rooms', groupId), { memberIDs: [admin] });
  });
  await assertFails(getDoc(doc(dbFor(admin), 'rooms', groupId)));
});

test('troca entre dois grupos e reabre no último grupo salvo no perfil', async () => {
  const user = { uid: admin, displayName: 'Ana', photoURL: null };
  const db = dbFor(admin);
  assert.equal(await assertSucceeds(ensureUserProfile(db, user)), null);
  const creator = { uid: admin, userName: 'Ana', photoURL: null };
  const first = await assertSucceeds(createGroup(db, { name: 'Academia', creator, challenge }));
  const second = await assertSucceeds(createGroup(db, { name: 'Leitura', creator, challenge }));

  const groups = async (client) => {
    const snapshot = await assertSucceeds(getDocs(groupsForMember(client, admin)));
    return snapshot.docs.map((group) => ({ id: group.id, data: group.data() }));
  };

  const available = await groups(db);
  assert.equal(available.length, 2);
  await assertSucceeds(saveLastGroupId(db, admin, second.id));
  assert.equal(selectActiveGroup(available, await ensureUserProfile(db, user)).id, second.id);
  await assertSucceeds(saveLastGroupId(db, admin, first.id));

  const reopened = dbFor(admin);
  const saved = await assertSucceeds(ensureUserProfile(reopened, user));
  assert.equal(selectActiveGroup(await groups(reopened), saved).id, first.id);
  assert.equal(selectActiveGroup(available.filter(({ id }) => id !== saved), saved).id, second.id);
});

test('cria o próprio perfil e preserva seus dados em logins seguintes', async () => {
  const db = dbFor(admin);
  const user = { uid: admin, displayName: '  Ana  ', photoURL: null };
  await assertSucceeds(ensureUserProfile(db, user));

  const ref = doc(db, 'users', admin);
  const original = (await assertSucceeds(getDoc(ref))).data();
  assert.equal(original.displayName, 'Ana');
  assert.equal(original.photoURL, null);
  assert.equal(original.lastGroupId, null);
  assert.ok(original.createdAt instanceof Timestamp);

  await assertSucceeds(updateDoc(ref, { displayName: 'Ana do Café', lastGroupId: groupId }));
  await assertSucceeds(ensureUserProfile(db, { ...user, displayName: 'Outro nome' }));
  const updated = (await assertSucceeds(getDoc(ref))).data();
  assert.equal(updated.displayName, 'Ana do Café');
  assert.equal(updated.lastGroupId, groupId);
  assert.ok(updated.createdAt.isEqual(original.createdAt));
});

test('primeiros logins simultâneos mantêm um único perfil', async () => {
  const user = { uid: guest, displayName: null, photoURL: null };
  const db = dbFor(guest);
  await Promise.all([
    assertSucceeds(ensureUserProfile(db, user)),
    assertSucceeds(ensureUserProfile(dbFor(guest), user)),
  ]);
  const snapshot = await assertSucceeds(getDoc(doc(db, 'users', guest)));
  assert.deepEqual(Object.keys(snapshot.data()).sort(), ['createdAt', 'displayName', 'lastGroupId', 'photoURL']);
  assert.equal(snapshot.data().displayName, null);
});

test('recusa ler, criar ou alterar o perfil de outra conta', async () => {
  const owner = dbFor(admin);
  const user = { uid: admin, displayName: 'Ana', photoURL: null };
  await assertFails(ensureUserProfile(dbFor(guest), user));
  await assertFails(setDoc(doc(dbFor(guest), 'users', admin), {
    displayName: null, photoURL: null, lastGroupId: null, createdAt: serverTimestamp(),
  }));
  await assertSucceeds(ensureUserProfile(owner, user));

  const other = doc(dbFor(guest), 'users', admin);
  await assertFails(getDoc(other));
  await assertFails(updateDoc(other, { displayName: 'Alterado' }));
  await assertFails(getDoc(doc(dbFor(), 'users', admin)));
  await assertFails(getDocs(collection(owner, 'users')));
});

test('recusa alterar a data de criação, campos inválidos e exclusão pelo cliente', async () => {
  const db = dbFor(admin);
  const ref = doc(db, 'users', admin);
  await assertFails(setDoc(ref, {
    displayName: null, photoURL: null, lastGroupId: null, createdAt: Timestamp.fromMillis(1),
  }));
  await assertSucceeds(ensureUserProfile(db, { uid: admin, displayName: null, photoURL: null }));
  await assertFails(updateDoc(ref, { createdAt: Timestamp.fromMillis(1) }));
  await assertFails(updateDoc(ref, { lastGroupId: '' }));
  await assertFails(updateDoc(ref, { role: 'admin' }));
  await assertFails(deleteDoc(ref));
});
