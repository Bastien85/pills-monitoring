import type { Dose, DoseKey, Frequency, Intake, Medication } from '../types';
import { daysBetween, parseLocalDate } from './date.ts';

export const isSameDose = (a: DoseKey, b: DoseKey) =>
  a.medicationId === b.medicationId && a.date === b.date && a.time === b.time;

export function isDueOn(frequency: Frequency, date: string) {
  switch (frequency.type) {
    case 'daily':
      return true;
    case 'weekdays':
      return frequency.days.includes(parseLocalDate(date).getDay());
    case 'interval': {
      const days = daysBetween(frequency.startDate, date);
      return days >= 0 && days % frequency.every === 0;
    }
  }
}

export function getDoses(medications: Medication[], intakes: Intake[], date: string): Dose[] {
  return medications
    .filter(({ frequency }) => isDueOn(frequency, date))
    .flatMap(({ id, name, color, times }) =>
      times.map((time) => {
        const key = { medicationId: id, date, time };
        const takenAt = intakes.find((intake) => isSameDose(intake, key))?.takenAt;
        return { ...key, name, color, takenAt };
      }),
    )
    .sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name));
}

/** Whether the dose is still planned by its medication and has not been taken. */
export const isDosePending = (medications: Medication[], intakes: Intake[], key: DoseKey) =>
  getDoses(medications, intakes, key.date).some((dose) => isSameDose(dose, key) && !dose.takenAt);
