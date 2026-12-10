import {
  collection, doc, query, runTransaction, serverTimestamp, where,
  type Firestore, type FirestoreDataConverter, type Timestamp,
} from 'firebase/firestore';
import type { Challenge } from './presets';

type GroupMember = {
  userName: string;
  photoURL: string | null;
  joinedAt: Timestamp;
};

export type Group = {
  name: string;
  adminID: string;
  memberIDs: string[];
  members: Record<string, GroupMember>;
  createdAt: Timestamp;
  inviteCode: string | null;
  status: 'active' | 'ended';
  currentPeriodId: string | null;
  challenge: Challenge;
};

const groupConverter: FirestoreDataConverter<Group> = {
  toFirestore(group) {
    return group;
  },
  fromFirestore(snapshot, options) {
    // Rules validate the document shape. Use estimates for pending server timestamps.
    return snapshot.data({ serverTimestamps: 'estimate', ...options }) as Group;
  },
};

function groupsCollection(db: Firestore) {
  return collection(db, 'groups').withConverter(groupConverter);
}

export function groupsForMember(db: Firestore, uid: string) {
  return query(groupsCollection(db), where('memberIDs', 'array-contains', uid));
}

export function groupById(db: Firestore, groupId: string) {
  return doc(groupsCollection(db), groupId);
}

export async function createGroup(db: Firestore, input: {
  name: string;
  creator: { uid: string; userName: string; photoURL: string | null };
  challenge: Challenge;
}) {
  const { uid, userName, photoURL } = input.creator;
  const ref = doc(groupsCollection(db));
  await runTransaction(db, async (transaction) => {
    transaction.set(ref, {
      name: input.name.trim(),
      adminID: uid,
      memberIDs: [uid],
      members: { [uid]: { userName: userName.trim(), photoURL, joinedAt: serverTimestamp() } },
      createdAt: serverTimestamp(),
      inviteCode: null,
      status: 'active',
      currentPeriodId: null,
      challenge: input.challenge,
    });
  });
  return ref;
}
