import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useForeground } from '../hooks/useForeground';
import { setupReminders } from '../reminders';
import { reload } from '../store';
import { colors } from '../theme';

export default function RootLayout() {
  // Notifies the store listeners, which also refills the reminder window.
  useForeground(reload);

  useEffect(() => {
    setupReminders().catch(console.error);
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
        }}
      />
    </>
  );
}
