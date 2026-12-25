import { useCallback, useState } from 'react';

import { toLocalDate } from '../utils/date.ts';
import { useForeground } from './useForeground';

/** Current local date, refreshed when the app comes back to the foreground. */
export function useToday() {
  const [today, setToday] = useState(() => toLocalDate(new Date()));
  useForeground(useCallback(() => setToday(toLocalDate(new Date())), []));
  return today;
}
