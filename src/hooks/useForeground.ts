import { useEffect } from 'react';
import { AppState } from 'react-native';

/** Calls `onForeground` each time the app becomes active again. */
export function useForeground(onForeground: () => void) {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') onForeground();
    });
    return () => subscription.remove();
  }, [onForeground]);
}
