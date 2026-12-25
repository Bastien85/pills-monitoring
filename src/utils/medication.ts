import type { TFunction } from 'i18next';

import type { Frequency, MedicationDraft } from '../types';
import { formatShortDate } from './date.ts';

export const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0];
export const MIN_INTERVAL = 2;
export const MAX_INTERVAL = 90;

export type DraftError = 'nameRequired' | 'timeRequired' | 'dayRequired';

export const addTime = (times: string[], time: string) => [...new Set([...times, time])].sort();

export const toggleDay = (days: number[], day: number) =>
  days.includes(day) ? days.filter((current) => current !== day) : [...days, day];

export const clampInterval = (every: number) =>
  Math.min(MAX_INTERVAL, Math.max(MIN_INTERVAL, every));

export function getDraftError({ name, times, frequency }: MedicationDraft): DraftError | undefined {
  if (!name.trim()) return 'nameRequired';
  if (frequency.type === 'weekdays' && !frequency.days.length) return 'dayRequired';
  if (!times.length) return 'timeRequired';
}

export function describeFrequency(frequency: Frequency, t: TFunction) {
  switch (frequency.type) {
    case 'daily':
      return t('frequency.daily');
    case 'weekdays':
      return WEEK_DAYS.filter((day) => frequency.days.includes(day))
        .map((day) => t(`days.short.${day}`))
        .join(', ');
    case 'interval':
      return t('frequency.intervalSummary', {
        every: frequency.every,
        date: formatShortDate(frequency.startDate),
      });
  }
}
