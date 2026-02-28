// Firebase Configuration
import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const firebaseConfig = {
    apiKey: 'AIzaSyDuZtQdGgzU5wj2EFSn3-176GhgEtP6tyo',
    authDomain: 'appaventure-e19e7.firebaseapp.com',
    projectId: 'appaventure-e19e7',
    storageBucket: 'appaventure-e19e7.firebasestorage.app',
    messagingSenderId: '986460018917',
    appId: '1:986460018917:web:21fb72a440854cb5991c0c',
    measurementId: 'G-LL08BTZX1E',
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

// Auth: use getAuth on web, initializeAuth with AsyncStorage on native
let auth: ReturnType<typeof getAuth>;
if (Platform.OS === 'web') {
    auth = getAuth(app);
} else {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    // @ts-ignore - getReactNativePersistence exists at runtime for native
    const { getReactNativePersistence } = require('firebase/auth');
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
    });
}
export { auth };

export default app;

