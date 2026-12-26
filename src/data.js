// Firestore, loaded on demand by the dashboard, forms and admin lists.
import {getFirestore, connectFirestoreEmulator} from 'firebase/firestore';
import {app} from './firebase';

export {doc, getDoc, getDocFromServer, setDoc, deleteDoc, serverTimestamp, collection, getDocs} from 'firebase/firestore';

export const db = getFirestore(app);
if (import.meta.env.MODE === 'test') {
  connectFirestoreEmulator(db, '127.0.0.1', Number(import.meta.env.VITE_FIRESTORE_PORT || 8080));
}
