import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { deleteApp, initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, deleteUser, getAuth } from 'firebase/auth';
import { getDocsFromServer, getFirestore } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { groupsForMember } from '../src/features/groups/groups.ts';
import { connectEmulators, emulatorProjectId } from '../src/lib/firebase-emulators.ts';

const app = initializeApp({ apiKey: 'demo-api-key', projectId: emulatorProjectId });
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);
connectEmulators({ auth, db, functions }, '127.0.0.1');

try {
  const { user } = await createUserWithEmailAndPassword(auth, `check-${randomUUID()}@example.com`, randomUUID());
  console.log('Auth local: cadastro confirmado.');

  const groups = await getDocsFromServer(groupsForMember(db, user.uid));
  assert.equal(groups.size, 0, 'A conta de teste deve começar sem grupos.');
  console.log('Firestore local: consulta autenticada permitida.');

  const health = httpsCallable(functions, 'emulatorHealth', { timeout: 10_000 });
  const result = await health();
  assert.deepEqual(result.data, { ok: true, uid: user.uid });
  console.log('Functions local: chamada autenticada confirmada.');
} finally {
  try {
    if (auth.currentUser) await deleteUser(auth.currentUser);
  } finally {
    await deleteApp(app);
  }
}
