import { FirebaseError } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  type Auth,
} from 'firebase/auth';

export type AuthMode = 'login' | 'cadastro';

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+$/.test(email.trim()) ? null : 'Informe um e-mail válido.';
}

export function validateCredentials(mode: AuthMode, email: string, password: string, confirmation: string) {
  const emailError = validateEmail(email);
  if (emailError) return emailError;
  if (!password) return 'Informe sua senha.';
  if (mode === 'cadastro' && password.length < 6) return 'Use uma senha com pelo menos seis caracteres.';
  if (mode === 'cadastro' && password !== confirmation) return 'As senhas precisam ser iguais.';
  return null;
}

export function authenticate(auth: Auth, mode: AuthMode, email: string, password: string) {
  const action = mode === 'cadastro' ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
  return action(auth, email.trim(), password);
}

export async function resetPassword(auth: Auth, email: string) {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (error) {
    if (!(error instanceof FirebaseError) || error.code !== 'auth/user-not-found') throw error;
  }
}

export function authErrorMessage(error: unknown, operation: AuthMode | 'recuperar' | 'sair') {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/network-request-failed':
        return 'Confira sua conexão e tente novamente.';
      case 'auth/too-many-requests':
        return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
      case 'auth/invalid-email':
        return 'Informe um e-mail válido.';
      case 'auth/weak-password':
      case 'auth/password-does-not-meet-requirements':
        return 'A senha não atende aos requisitos. Escolha uma senha mais forte e tente novamente.';
    }
  }

  switch (operation) {
    case 'cadastro': return 'Não foi possível criar a conta. Confira o e-mail e tente novamente.';
    case 'login': return 'Não foi possível entrar. Confira o e-mail e a senha.';
    case 'recuperar': return 'Não foi possível enviar o link. Tente novamente.';
    case 'sair': return 'Não foi possível sair da conta. Tente novamente.';
  }
}
