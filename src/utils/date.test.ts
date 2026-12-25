import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  daysBetween,
  formatLongDate,
  formatShortDate,
  parseLocalDate,
  parseLocalTime,
  toLocalDate,
  toLocalTime,
} from './date.ts';

test('formats local dates and times with leading zeros', () => {
  const date = new Date(2026, 0, 5, 8, 3);
  assert.equal(toLocalDate(date), '2026-01-05');
  assert.equal(toLocalTime(date), '08:03');
});

test('keeps the local date close to midnight', () => {
  assert.equal(toLocalDate(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
  assert.equal(toLocalDate(new Date(2027, 0, 1, 0, 0)), '2027-01-01');
});

test('parsing reverses formatting', () => {
  assert.equal(toLocalDate(parseLocalDate('2026-03-29')), '2026-03-29');
  assert.equal(toLocalTime(parseLocalTime('21:45')), '21:45');
});

test('formats a short date', () => {
  assert.equal(formatShortDate('2026-12-25'), '25/12');
});

test('counts days across a daylight saving change', () => {
  assert.equal(daysBetween('2026-03-28', '2026-03-30'), 2);
  assert.equal(daysBetween('2026-12-25', '2026-12-24'), -1);
});

test('formats a long date with a capital letter', () => {
  assert.equal(formatLongDate('2026-12-25', 'fr'), 'Vendredi 25 décembre');
});
