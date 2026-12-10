import { randomInt } from 'node:crypto';
import { getApps, initializeApp } from 'firebase-admin/app';
import { FieldPath, FieldValue, getFirestore, type Transaction } from 'firebase-admin/firestore';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

const app = getApps()[0] ?? initializeApp();
const db = getFirestore(app);
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const prefixes = new Map([
  ['gym', 'ACAD'], ['reading', 'LEIT'], ['early_bird', 'CEDO'], ['late', 'ATRA'],
  ['qr_checkin', 'QR'], ['phone_down', 'MESA'], ['no_delivery', 'PEDI'], ['swear_jar', 'POTE'],
]);
const groupIdPattern = /^[A-Za-z0-9]{20}$/;
const codePattern = /^[A-Z]{2,4}-[A-HJ-NP-Z2-9]{6}$/;
const maxCodeAttempts = 8;

type Renewal = { uid: string; expectedCode: string | null };

function randomCode(preset: string) {
  const suffix = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
  return `${prefixes.get(preset) ?? 'CLUB'}-${suffix}`;
}

async function issueInvite(groupId: string, renewal?: Renewal) {
  const groupRef = db.collection('groups').doc(groupId);
  const invites = db.collection('inviteCodes');

  for (let attempt = 0; attempt < maxCodeAttempts; attempt++) {
    const result = await db.runTransaction(async (transaction) => {
      const group = (await transaction.get(groupRef)).data();
      if (renewal && (!group || group.adminID !== renewal.uid)) {
        throw new HttpsError('permission-denied', 'Só a administração do grupo pode renovar o convite.');
      }
      if (!group || group.status !== 'active') {
        if (renewal) throw new HttpsError('failed-precondition', 'Este grupo já foi encerrado.');
        return null;
      }

      const currentCode = typeof group.inviteCode === 'string' ? group.inviteCode : null;
      if (currentCode && (!renewal || currentCode !== renewal.expectedCode)) {
        return currentCode;
      }

      const code = randomCode(group.challenge.preset);
      const invite = invites.doc(code);
      if ((await transaction.get(invite)).exists) return undefined;

      const previousRef = currentCode ? invites.doc(currentCode) : null;
      const previous = previousRef ? await transaction.get(previousRef) : null;

      if (previous?.exists) transaction.update(previous.ref, { revoked: true });
      transaction.create(invite, { groupId, createdBy: group.adminID, revoked: false });
      transaction.update(groupRef, { inviteCode: code });
      return code;
    });

    if (result !== undefined) return result;
  }

  throw new HttpsError('resource-exhausted', 'Não foi possível gerar um código. Tente novamente.');
}

export const createGroupInvite = onDocumentCreated({
  document: 'groups/{groupId}',
  retry: true,
}, async ({ params }) => {
  await issueInvite(params.groupId);
});

export const renewGroupInvite = onCall(async ({ auth, data }) => {
  if (!auth) throw new HttpsError('unauthenticated', 'Entre na sua conta para continuar.');

  const groupId: unknown = data?.groupId;
  const expectedCode: unknown = data?.expectedCode;
  if (typeof groupId !== 'string' || !groupIdPattern.test(groupId) ||
      (expectedCode !== null && (typeof expectedCode !== 'string' || !codePattern.test(expectedCode)))) {
    throw new HttpsError('invalid-argument', 'Informe o grupo e o código atual do convite.');
  }

  const code = await issueInvite(groupId, { uid: auth.uid, expectedCode });
  return { code };
});


function parseInviteCode(value: unknown) {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!codePattern.test(code)) throw new HttpsError('invalid-argument', 'Informe um código de convite válido.');
  return code;
}

async function readActiveInvite(transaction: Transaction, code: string) {
  const invite = (await transaction.get(db.collection('inviteCodes').doc(code))).data();
  if (!invite || invite.revoked !== false || typeof invite.groupId !== 'string' || !groupIdPattern.test(invite.groupId)) {
    throw new HttpsError('not-found', 'Esse código não está mais disponível.');
  }
  const groupRef = db.collection('groups').doc(invite.groupId);
  const group = (await transaction.get(groupRef)).data();
  if (!group || group.status !== 'active' || group.inviteCode !== code) {
    throw new HttpsError('not-found', 'Esse código não está mais disponível.');
  }
  return { group, groupRef };
}

export const previewGroupInvite = onCall(async ({ auth, data }) => {
  if (!auth) throw new HttpsError('unauthenticated', 'Entre na sua conta para continuar.');
  const code = parseInviteCode(data?.code);

  return db.runTransaction(async (transaction) => {
    const { group } = await readActiveInvite(transaction, code);
    return { name: group.name };
  }, { readOnly: true });
});

export const joinGroup = onCall(async ({ auth, data }) => {
  if (!auth) throw new HttpsError('unauthenticated', 'Entre na sua conta para continuar.');
  const code = parseInviteCode(data?.code);
  const userName = typeof data?.userName === 'string' ? data.userName.trim() : '';
  if (!userName || userName.length > 80) {
    throw new HttpsError('invalid-argument', 'Informe como você quer aparecer no grupo.');
  }

  return db.runTransaction(async (transaction) => {
    const { group, groupRef } = await readActiveInvite(transaction, code);
    if (!group.memberIDs.includes(auth.uid)) {
      transaction.update(
        groupRef,
        'memberIDs', FieldValue.arrayUnion(auth.uid),
        new FieldPath('members', auth.uid), { userName, photoURL: null, joinedAt: FieldValue.serverTimestamp() },
      );
    }
    return { groupId: groupRef.id };
  });
});
