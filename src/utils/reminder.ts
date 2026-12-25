import type { Dose, Intake, Medication } from '../types';
import { addDays, toDate, toLocalDate } from './date.ts';
import { getDoses } from './dose.ts';

const WINDOW_DAYS = 14;
// Android allows 500 alarms per app.
const MAX_REMINDERS = 400;

/** `at` is the reminder timestamp in milliseconds. */
export type Reminder = { id: string; at: number; dose: Dose };

export const getReminderId = ({ medicationId, date, time }: Dose) =>
  `${medicationId}_${date}_${time}`;

/** Doses not taken yet, from `now` to the end of the reminder window. */
export function getUpcomingReminders(
  medications: Medication[],
  intakes: Intake[],
  now: Date,
): Reminder[] {
  const today = toLocalDate(now);
  return Array.from({ length: WINDOW_DAYS }, (_, index) => addDays(today, index))
    .flatMap((date) => getDoses(medications, intakes, date))
    .filter(({ takenAt }) => !takenAt)
    .map((dose) => ({
      id: getReminderId(dose),
      at: toDate(dose.date, dose.time).getTime(),
      dose,
    }))
    .filter(({ at }) => at > now.getTime())
    .slice(0, MAX_REMINDERS);
}
