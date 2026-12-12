// Firebase app, App Check and sign-in. main.jsx loads this module after the
// page has rendered, so public pages show without waiting for Firebase.
// The database SDK lives in data.js and loads only where it is needed.
import {initializeAppCheck} from 'firebase/app-check';
import {initializeApp} from 'firebase/app';
import {AppCheckProvider} from './app-check-provider';
import {getAuth, GoogleAuthProvider, connectAuthEmulator} from 'firebase/auth';

export {onAuthStateChanged, signInWithPopup, signOut} from 'firebase/auth';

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
if (import.meta.env.MODE === 'test') {
  if (location.hostname !== '127.0.0.1' || __FIREBASE__.projectId !== 'demo-four-sites') throw Error('Emulators require a local demo project');
  connectAuthEmulator(auth, `http://127.0.0.1:${import.meta.env.VITE_AUTH_PORT || 9099}`, {disableWarnings: true});
}
export const provider = new GoogleAuthProvider();
provider.setCustomParameters({prompt: 'select_account'});
