import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';

import type { ReactNode } from 'react';

export function AppProviders({ children }: { readonly children: ReactNode }): React.JSX.Element {
  const [client] = useState(
    () =>
      new QueryClient(
        process.env.NODE_ENV === 'test'
          ? { defaultOptions: { queries: { gcTime: Infinity }, mutations: { gcTime: Infinity } } }
          : undefined
      )
  );
  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }
    const subscription = AppState.addEventListener('change', (state) => {
      focusManager.setFocused(state === 'active');
    });
    return () => {
      subscription.remove();
      focusManager.setFocused(undefined);
    };
  }, []);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
