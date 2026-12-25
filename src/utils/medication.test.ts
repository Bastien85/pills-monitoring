import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { TFunction } from 'i18next';

import type { MedicationDraft } from '../types';
import { addTime, clampInterval, describeFrequency, getDraftError, toggleDay } from './medication.ts';

const draft: MedicationDraft = {
  name: 'Doliprane',
  color: 'coral',
  times: ['08:00'],
  frequency: { type: 'daily' },
};

const t = ((key: string, options?: object) =>
  options ? `${key} ${JSON.stringify(options)}` : key) as unknown as TFunction;

test('adds times sorted and without duplicates', () => {
  assert.deepEqual(addTime(['12:00'], '08:00'), ['08:00', '12:00']);
  assert.deepEqual(addTime(['08:00'], '08:00'), ['08:00']);
});

test('toggles a day', () => {
  assert.deepEqual(toggleDay([1], 0), [1, 0]);
  assert.deepEqual(toggleDay([1, 0], 1), [0]);
});

test('clamps the interval', () => {
  assert.equal(clampInterval(1), 2);
  assert.equal(clampInterval(3), 3);
  assert.equal(clampInterval(91), 90);
});

test('accepts a complete draft', () => {
  assert.equal(getDraftError(draft), undefined);
});

test('reports what is missing in a draft', () => {
  assert.equal(getDraftError({ ...draft, name: '  ' }), 'nameRequired');
  assert.equal(getDraftError({ ...draft, times: [] }), 'timeRequired');
  assert.equal(getDraftError({ ...draft, frequency: { type: 'weekdays', days: [] } }), 'dayRequired');
});

test('describes each frequency', () => {
  assert.equal(describeFrequency({ type: 'daily' }, t), 'frequency.daily');
  assert.equal(
    describeFrequency({ type: 'weekdays', days: [0, 3, 1] }, t),
    'days.short.1, days.short.3, days.short.0',
  );
  assert.equal(
    describeFrequency({ type: 'interval', every: 3, startDate: '2026-12-25' }, t),
    'frequency.intervalSummary {"every":3,"date":"25/12"}',
  );
});
