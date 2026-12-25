import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Medication } from '../types';
import { getDoses, isDosePending, isDueOn } from './dose.ts';

const medication: Medication = {
  id: 'a',
  name: 'Doliprane',
  color: 'coral',
  times: ['08:00', '20:00'],
  frequency: { type: 'daily' },
};

// 2026-12-25 is a Friday.
const DATE = '2026-12-25';

test('daily medications are always due', () => {
  assert.equal(isDueOn({ type: 'daily' }, DATE), true);
});

test('weekday medications are due on the selected days', () => {
  assert.equal(isDueOn({ type: 'weekdays', days: [5] }, DATE), true);
  assert.equal(isDueOn({ type: 'weekdays', days: [0, 4] }, DATE), false);
});

test('interval medications are due every N days from the start date', () => {
  const frequency = { type: 'interval', every: 3, startDate: DATE } as const;
  assert.equal(isDueOn(frequency, '2026-12-25'), true);
  assert.equal(isDueOn(frequency, '2026-12-27'), false);
  assert.equal(isDueOn(frequency, '2026-12-28'), true);
  assert.equal(isDueOn(frequency, '2026-12-22'), false);
});

test('intervals stay correct across daylight saving changes', () => {
  const frequency = { type: 'interval', every: 2, startDate: '2026-03-28' } as const;
  assert.equal(isDueOn(frequency, '2026-03-29'), false);
  assert.equal(isDueOn(frequency, '2026-03-30'), true);
});

test('lists doses by time, then name', () => {
  const other: Medication = { ...medication, id: 'b', name: 'Aspirine', times: ['08:00'] };
  const doses = getDoses([medication, other], [], DATE);
  assert.deepEqual(
    doses.map(({ name, time }) => `${time} ${name}`),
    ['08:00 Aspirine', '08:00 Doliprane', '20:00 Doliprane'],
  );
});

test('marks only the matching dose as taken', () => {
  const takenAt = '2026-12-25T07:05:00.000Z';
  const intakes = [
    { medicationId: 'a', date: DATE, time: '08:00', takenAt },
    { medicationId: 'a', date: '2026-12-24', time: '20:00', takenAt },
  ];
  assert.deepEqual(
    getDoses([medication], intakes, DATE).map((dose) => dose.takenAt),
    [takenAt, undefined],
  );
});

test('leaves out medications that are not due', () => {
  const sunday: Medication = { ...medication, frequency: { type: 'weekdays', days: [0] } };
  assert.deepEqual(getDoses([sunday], [], DATE), []);
});

test('a dose is pending until it is taken or no longer planned', () => {
  const key = { medicationId: 'a', date: DATE, time: '08:00' };
  const intake = { ...key, takenAt: '2026-12-25T07:05:00.000Z' };
  assert.equal(isDosePending([medication], [], key), true);
  assert.equal(isDosePending([medication], [intake], key), false);
  assert.equal(isDosePending([{ ...medication, times: ['09:00'] }], [], key), false);
  assert.equal(isDosePending([], [], key), false);
});
