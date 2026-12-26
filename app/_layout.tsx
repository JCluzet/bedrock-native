// app/_layout.tsx
import '@/global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppProviders } from '@/src/providers/AppProviders';
import { ErrorBoundary } from '@/src/shared/components/ErrorBoundary';

const routerSettings = { anchor: 'index' };
export { routerSettings as unstable_settings };

export default function RootLayout(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <AppProviders>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="add" options={{ headerShown: false, presentation: 'modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </AppProviders>
    </ErrorBoundary>
  );
}
