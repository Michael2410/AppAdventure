import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';
import React, { useEffect } from 'react';
import { auth } from '../src/config/firebase';
import { Colors } from '../src/constants/theme';
import { subscribeToAdventures } from '../src/services/adventureService';
import { useAdventureStore } from '../src/store/useAdventureStore';
import { useAuthStore } from '../src/store/useAuthStore';

export default function RootLayout() {
  const { setUser, setLoading: setAuthLoading, user } = useAuthStore();
  const { setAdventures, setLoading: setDataLoading } = useAdventureStore();

  // Listen to auth state changes
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsubAuth();
  }, []);

  // Listen to adventure data changes when user is logged in
  useEffect(() => {
    if (!user) {
      setAdventures([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    const unsubData = subscribeToAdventures(user.uid, (adventures) => {
      setAdventures(adventures);
      setDataLoading(false);
    });

    return () => unsubData();
  }, [user]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen
          name="adventure/new"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="adventure/[id]" />
        <Stack.Screen name="adventure/edit/[id]" />
      </Stack>
    </>
  );
}
