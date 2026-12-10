import { FirebaseError } from 'firebase/app';
import { httpsCallable, type Functions } from 'firebase/functions';

export function normalizeInviteCode(input: string) {
  return input.trim().toUpperCase();
}

export function isInviteCode(code: string) {
  return /^[A-Z]{2,4}-[A-HJ-NP-Z2-9]{6}$/.test(code);
}

export function parseInviteQr(payload: string) {
  const text = payload.trim();
  const appLink = /^challengeclub:\/\/\/?convite\/([^/?#]+)\/?(?:[?#].*)?$/i.exec(text);
  const expoLink = /^exps?:\/\/[^/?#]+\/--\/convite\/([^/?#]+)\/?(?:[?#].*)?$/i.exec(text);
  const encodedCode = (appLink ?? expoLink)?.[1];
  if (!encodedCode) return null;

  try {
    const code = normalizeInviteCode(decodeURIComponent(encodedCode));
    return isInviteCode(code) ? code : null;
  } catch {
    return null;
  }
}

export function inviteLinkPath(code: string) {
  return `convite/${code}`;
}

export async function renewGroupInvite(functions: Functions, groupId: string, expectedCode: string | null) {
  const renew = httpsCallable<{ groupId: string; expectedCode: string | null }, { code: string }>(functions, 'renewGroupInvite');
  return (await renew({ groupId, expectedCode })).data;
}

export async function previewGroupInvite(functions: Functions, code: string) {
  const preview = httpsCallable<{ code: string }, { name: string }>(functions, 'previewGroupInvite');
  return (await preview({ code })).data;
}

export async function joinGroup(functions: Functions, code: string, userName: string) {
  const join = httpsCallable<{ code: string; userName: string }, { groupId: string }>(functions, 'joinGroup');
  return (await join({ code, userName })).data;
}

export function groupInviteError(error: unknown) {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'functions/not-found':
        return 'Esse código é inválido ou foi substituído. Peça um código novo à turma.';
      case 'functions/unauthenticated':
        return 'Entre na sua conta para usar um convite.';
      case 'functions/invalid-argument':
        return 'Confira o código e o nome que você digitou.';
    }
  }
  return 'Não foi possível usar o convite. Confira sua conexão e tente novamente.';
}
