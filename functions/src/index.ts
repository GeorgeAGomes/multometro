import { HttpsError, onCall } from 'firebase-functions/v2/https';

export const emulatorHealth = onCall((request) => {
  if (process.env.FUNCTIONS_EMULATOR !== 'true') {
    throw new HttpsError('failed-precondition', 'Disponível apenas no emulador.');
  }
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Entre com uma conta local para continuar.');
  }
  return { ok: true, uid: request.auth.uid };
});

export { createGroupInvite, joinGroup, previewGroupInvite, renewGroupInvite } from './invites';
