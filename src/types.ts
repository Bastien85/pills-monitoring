import type { MedicationColor } from './theme';

export type Frequency =
  | { type: 'daily' }
  /** Days follow `Date.getDay()`: 0 is Sunday. */
  | { type: 'weekdays'; days: number[] }
  /** `startDate` is a local date formatted as YYYY-MM-DD. */
  | { type: 'interval'; every: number; startDate: string };

export type MedicationDraft = {
  name: string;
  color: MedicationColor;
  /** Local times formatted as HH:mm, sorted. */
  times: string[];
  frequency: Frequency;
};

export type Medication = MedicationDraft & { id: string };

export type DoseKey = {
  medicationId: string;
  /** Scheduled local date (YYYY-MM-DD) and time (HH:mm). */
  date: string;
  time: string;
};

/** `takenAt` is an ISO timestamp. */
export type Intake = DoseKey & { takenAt: string };

export type Dose = DoseKey & { name: string; color: MedicationColor; takenAt?: string };
