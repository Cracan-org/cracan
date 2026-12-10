import {initializeAppCheck} from 'firebase/app-check';
import {initializeApp} from 'firebase/app';
import {AppCheckProvider} from './app-check-provider';
import {getAuth, GoogleAuthProvider, connectAuthEmulator} from 'firebase/auth';
import {getFirestore, connectFirestoreEmulator} from 'firebase/firestore';

const {appCheckSiteKey, ...firebaseConfig} = __FIREBASE__;
export const app = initializeApp(firebaseConfig);
const appCheckHosts = ['cracan.org', 'www.cracan.org', 'cracan-web-2026.web.app', 'cracan-web-2026.firebaseapp.com'];
if (appCheckSiteKey && appCheckHosts.includes(location.hostname)) {
  initializeAppCheck(app, {
    provider: new AppCheckProvider(appCheckSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
export const auth = getAuth(app);
export const db = getFirestore(app);
if (import.meta.env.MODE === 'test') {
  if (location.hostname !== '127.0.0.1' || __FIREBASE__.projectId !== 'demo-four-sites') throw Error('Emulators require a local demo project');
  connectAuthEmulator(auth, `http://127.0.0.1:${import.meta.env.VITE_AUTH_PORT || 9099}`, {disableWarnings: true});
  connectFirestoreEmulator(db, '127.0.0.1', Number(import.meta.env.VITE_FIRESTORE_PORT || 8080));
}
export const provider = new GoogleAuthProvider();
provider.setCustomParameters({prompt: 'select_account'});
