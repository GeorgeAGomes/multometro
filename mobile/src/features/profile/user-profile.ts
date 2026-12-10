import type { User } from 'firebase/auth';
import { doc, getDoc, runTransaction, serverTimestamp, updateDoc, type Firestore } from 'firebase/firestore';

export async function ensureUserProfile(db: Firestore, user: Pick<User, 'uid' | 'displayName' | 'photoURL'>) {
  const ref = doc(db, 'users', user.uid);
  const snapshot = await getDoc(ref);
  if (snapshot.exists()) {
    const lastGroupId: unknown = snapshot.get('lastGroupId');
    return typeof lastGroupId === 'string' ? lastGroupId : null;
  }

  return runTransaction(db, async (transaction) => {
    const existing = await transaction.get(ref);
    if (existing.exists()) {
      const lastGroupId: unknown = existing.get('lastGroupId');
      return typeof lastGroupId === 'string' ? lastGroupId : null;
    }

    transaction.set(ref, {
      displayName: user.displayName?.trim().slice(0, 80) || null,
      photoURL: user.photoURL && user.photoURL.length <= 2048 ? user.photoURL : null,
      lastGroupId: null,
      createdAt: serverTimestamp(),
    });
    return null;
  });
}

export function saveLastGroupId(db: Firestore, uid: string, groupId: string) {
  return updateDoc(doc(db, 'users', uid), { lastGroupId: groupId });
}
