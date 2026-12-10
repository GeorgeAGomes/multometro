import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import {
  collection, connectFirestoreEmulator, doc, getDocFromServer, getDocsFromServer,
  getFirestore, query, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
import { inviteLinkPath, joinGroup, parseInviteQr, previewGroupInvite } from '../src/features/groups/group-invites.ts';
import { createGroup, groupById, groupsForMember } from '../src/features/groups/groups.ts';
import { challengePresets, createChallengeFromPreset } from '../src/features/groups/presets.ts';

const projectId = 'demo-challenge-club-rules';
const config = JSON.parse(await readFile(new URL('../../firebase.rules-test.json', import.meta.url), 'utf8'));
const { auth: authServer, firestore, functions } = config.emulators;

function connectClient() {
  const app = initializeApp({ apiKey: 'demo-api-key', projectId }, randomUUID());
  const auth = getAuth(app);
  const db = getFirestore(app);
  const callable = getFunctions(app);
  connectAuthEmulator(auth, `http://${authServer.host}:${authServer.port}`, { disableWarnings: true });
  connectFirestoreEmulator(db, firestore.host, firestore.port);
  connectFunctionsEmulator(callable, functions.host, functions.port);
  return { app, auth, db, callable, renew: httpsCallable(callable, 'renewGroupInvite', { timeout: 15_000 }) };
}

async function createAccount(auth) {
  const credentials = await createUserWithEmailAndPassword(auth, `invite-${randomUUID()}@example.com`, randomUUID());
  return credentials.user;
}

async function waitForFirstInvite(ref) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const code = (await getDocFromServer(ref)).get('inviteCode');
    if (typeof code === 'string') return code;
    await delay(200);
  }
  throw new Error('A função não gerou o convite inicial.');
}

test('gera convite automaticamente e permite renovar uma vez por código anterior', { timeout: 60_000 }, async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Execute com pnpm test:invites.');
  const admin = connectClient();
  const guest = connectClient();
  const environment = await initializeTestEnvironment({ projectId, firestore });
  try {
    const owner = await createAccount(admin.auth);
    await assert.rejects(guest.renew({ groupId: 'ABCDEFGHIJKLMNOPQRST', expectedCode: null }), {
      code: 'functions/unauthenticated',
    });
    const invited = await createAccount(guest.auth);

    const ref = await createGroup(admin.db, {
      name: 'Academia de teste',
      creator: { uid: owner.uid, userName: 'Ana', photoURL: null },
      challenge: createChallengeFromPreset(challengePresets[0], 'America/Sao_Paulo'),
    });

    const initialCode = await waitForFirstInvite(ref);
    assert.match(initialCode, /^ACAD-[A-HJ-NP-Z2-9]{6}$/);
    const oldRef = doc(admin.db, 'inviteCodes', initialCode);
    await assertFails(getDocFromServer(oldRef));
    await assertFails(setDoc(oldRef, { revoked: false }));
    await assert.rejects(guest.renew({ groupId: ref.id, expectedCode: initialCode }), {
      code: 'functions/permission-denied',
    });

    await environment.withSecurityRulesDisabled(async (context) => {
      const group = doc(context.firestore(), 'groups', ref.id);
      const ownerProfile = (await getDocFromServer(group)).get(`members.${owner.uid}`);
      await updateDoc(group, {
        memberIDs: [owner.uid, invited.uid],
        members: { [owner.uid]: ownerProfile, [invited.uid]: { ...ownerProfile, userName: 'Bruno' } },
      });
    });
    assert.equal((await getDocFromServer(groupById(guest.db, ref.id))).get('inviteCode'), initialCode);
    await assertFails(getDocFromServer(doc(guest.db, 'inviteCodes', initialCode)));
    await assert.rejects(guest.renew({ groupId: ref.id, expectedCode: initialCode }), {
      code: 'functions/permission-denied',
    });

    const results = await Promise.all([
      admin.renew({ groupId: ref.id, expectedCode: initialCode }),
      admin.renew({ groupId: ref.id, expectedCode: initialCode }),
    ]);
    const { code } = results[0].data;
    assert.match(code, /^ACAD-[A-HJ-NP-Z2-9]{6}$/);
    assert.notEqual(code, initialCode);
    assert.equal(results[1].data.code, code);
    assert.equal((await getDocFromServer(groupById(admin.db, ref.id))).get('inviteCode'), code);

    await environment.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      const snapshots = await getDocsFromServer(query(collection(db, 'inviteCodes'), where('groupId', '==', ref.id)));
      const codes = new Map(snapshots.docs.map((invite) => [invite.id, invite.data()]));
      assert.equal(codes.size, 2);
      assert.equal(codes.get(initialCode).revoked, true);
      assert.deepEqual(codes.get(code), { groupId: ref.id, createdBy: owner.uid, revoked: false });
    });
  } finally {
    await Promise.all([environment.cleanup(), deleteApp(admin.app), deleteApp(guest.app)]);
  }
});


test('uma segunda conta usa o código vigente e passa a ver o mesmo grupo', { timeout: 60_000 }, async () => {
  const admin = connectClient();
  const guest = connectClient();
  try {
    const owner = await createAccount(admin.auth);
    await assert.rejects(previewGroupInvite(guest.callable, 'ACAD-7K4P9M'), { code: 'functions/unauthenticated' });
    const invited = await createAccount(guest.auth);
    const ref = await createGroup(admin.db, {
      name: 'Academia dos amigos',
      creator: { uid: owner.uid, userName: 'Ana', photoURL: null },
      challenge: createChallengeFromPreset(challengePresets[0], 'America/Sao_Paulo'),
    });
    const previous = await waitForFirstInvite(ref);
    const { code } = (await admin.renew({ groupId: ref.id, expectedCode: previous })).data;

    await assert.rejects(previewGroupInvite(guest.callable, 'código inválido'), { code: 'functions/invalid-argument' });
    await assert.rejects(previewGroupInvite(guest.callable, previous), { code: 'functions/not-found' });
    await assert.rejects(joinGroup(guest.callable, previous, 'Bruno'), { code: 'functions/not-found' });
    await assert.rejects(joinGroup(guest.callable, code, '  '), { code: 'functions/invalid-argument' });
    await assertFails(getDocFromServer(groupById(guest.db, ref.id)));
    assert.deepEqual(await previewGroupInvite(guest.callable, '  ' + code.toLowerCase() + '  '), { name: 'Academia dos amigos' });

    const scannedCode = parseInviteQr('challengeclub://' + inviteLinkPath(code));
    assert.equal(scannedCode, code);
    assert.deepEqual(await previewGroupInvite(guest.callable, scannedCode), { name: 'Academia dos amigos' });

    const results = await Promise.all([
      joinGroup(guest.callable, scannedCode, '  Bruno  '),
      joinGroup(guest.callable, code, '  Bruno  '),
    ]);
    assert.deepEqual(results, [{ groupId: ref.id }, { groupId: ref.id }]);
    await joinGroup(guest.callable, code, 'Outro nome');

    const fromAdmin = await getDocsFromServer(groupsForMember(admin.db, owner.uid));
    const fromGuest = await getDocsFromServer(groupsForMember(guest.db, invited.uid));
    assert.deepEqual(fromAdmin.docs.map((item) => item.id), [ref.id]);
    assert.deepEqual(fromGuest.docs.map((item) => item.id), [ref.id]);
    const group = fromGuest.docs[0].data();
    assert.deepEqual(group.memberIDs, [owner.uid, invited.uid]);
    assert.equal(group.members[invited.uid].userName, 'Bruno');
    assert.ok(group.members[invited.uid].joinedAt.toMillis() > 0);
  } finally {
    await Promise.all([deleteApp(admin.app), deleteApp(guest.app)]);
  }
});
