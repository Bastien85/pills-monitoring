import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Medication } from '../types';
import { getUpcomingReminders } from './reminder.ts';

const medication: Medication = {
  id: 'a',
  name: 'Doliprane',
  color: 'coral',
  times: ['08:00', '20:00'],
  frequency: { type: 'daily' },
};
const NOW = new Date(2026, 11, 25, 12, 0);

const getIds = (...args: Parameters<typeof getUpcomingReminders>) =>
  getUpcomingReminders(...args).map(({ id }) => id);

test('covers 14 days, without the times already past', () => {
  const reminders = getUpcomingReminders([medication], [], NOW);
  assert.equal(reminders.length, 27);
  assert.equal(reminders[0].id, 'a_2026-12-25_20:00');
  assert.equal(reminders[0].at, new Date(2026, 11, 25, 20, 0).getTime());
  assert.equal(reminders.at(-1)?.id, 'a_2027-01-07_20:00');
});

test('skips a dose taken early, but keeps the next ones', () => {
  const intake = {
    medicationId: 'a',
    date: '2026-12-25',
    time: '20:00',
    takenAt: NOW.toISOString(),
  };
  assert.equal(getIds([medication], [intake], NOW)[0], 'a_2026-12-26_08:00');
});

test('follows the frequency', () => {
  const frequency = { type: 'interval', every: 7, startDate: '2026-12-26' } as const;
  assert.deepEqual(getIds([{ ...medication, times: ['08:00'], frequency }], [], NOW), [
    'a_2026-12-26_08:00',
    'a_2027-01-02_08:00',
  ]);
});

test('keeps the soonest reminders when there are too many', () => {
  const medications = Array.from({ length: 20 }, (_, index) => ({
    ...medication,
    id: `${index}`,
  }));
  const reminders = getUpcomingReminders(medications, [], NOW);
  assert.equal(reminders.length, 400);
  assert.ok(reminders.every(({ at }, index) => !index || at >= reminders[index - 1].at));
});

test('keeps the local time across a daylight saving change', () => {
  const [, second] = getUpcomingReminders(
    [{ ...medication, times: ['08:00'] }],
    [],
    new Date(2026, 2, 28, 7, 0),
  );
  assert.equal(second.at, new Date(2026, 2, 29, 8, 0).getTime());
});
