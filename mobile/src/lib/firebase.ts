import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import type { Persistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { Platform } from 'react-native';
import { connectEmulators, emulatorProjectId } from './firebase-emulators';

const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
const authDomain = process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN;
const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
const appId = process.env.EXPO_PUBLIC_FIREBASE_APP_ID;

const useEmulators = __DEV__ && process.env.EXPO_PUBLIC_FIREBASE_USE_EMULATORS === 'true';
const productionOptions = apiKey && authDomain && projectId && appId
  ? { apiKey, authDomain, projectId, appId }
  : null;

export const backend = useEmulators
  ? configureBackend({ apiKey: 'demo-api-key', projectId: emulatorProjectId })
  : productionOptions && configureBackend(productionOptions);

function configureBackend(options: FirebaseOptions) {
  const appName = useEmulators ? emulatorProjectId : '[DEFAULT]';
  const existingApp = getApps().find((app) => app.name === appName);
  const app = existingApp ?? initializeApp(options, appName);

  // Metro loads the React Native export, which the shared Firebase typings omit.
  const nativeAuth = firebaseAuth as typeof firebaseAuth & {
    getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
  };
  const auth = existingApp
    ? nativeAuth.getAuth(app)
    : nativeAuth.initializeAuth(app, { persistence: nativeAuth.getReactNativePersistence(AsyncStorage) });
  const services = { auth, db: getFirestore(app), functions: getFunctions(app) };

  if (useEmulators && !existingApp) {
    connectEmulators(services, Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1');
  }
  return services;
}
