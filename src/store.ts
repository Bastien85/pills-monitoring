import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import type { DoseKey, Intake, Medication, MedicationDraft } from './types';
import { isDosePending, isSameDose } from './utils/dose.ts';

type AppData = { version: 1; medications: Medication[]; intakes: Intake[] };

const EMPTY_DATA: AppData = { version: 1, medications: [], intakes: [] };

const getFile = () => new File(Paths.document, 'data.json');

function load(): AppData {
  const file = getFile();
  return file.exists ? { ...EMPTY_DATA, ...JSON.parse(file.textSync()) } : EMPTY_DATA;
}

let data = load();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

// Starts from the file, which a background task may have changed. Writes to a temporary file
// first, so that an interrupted write cannot corrupt the data.
function update(getChanges: (current: AppData) => Partial<AppData>) {
  const current = load();
  data = { ...current, ...getChanges(current) };
  const temporaryFile = new File(Paths.document, 'data.tmp.json');
  temporaryFile.writeSync(JSON.stringify(data));
  temporaryFile.moveSync(getFile(), { overwrite: true });
  notify();
}

export function reload() {
  data = load();
  notify();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getMedications = () => data.medications;
export const getIntakes = () => data.intakes;

export const useMedications = () => useSyncExternalStore(subscribe, getMedications);
export const useIntakes = () => useSyncExternalStore(subscribe, getIntakes);

export const findMedication = (id?: string) =>
  getMedications().find((medication) => medication.id === id);

export const addMedication = (draft: MedicationDraft) =>
  update(({ medications }) => ({
    medications: [...medications, { ...draft, id: Date.now().toString(36) }],
  }));

export const updateMedication = (id: string, draft: MedicationDraft) =>
  update(({ medications }) => ({
    medications: medications.map((medication) =>
      medication.id === id ? { ...draft, id } : medication,
    ),
  }));

export const removeMedication = (id: string) =>
  update(({ medications, intakes }) => ({
    medications: medications.filter((medication) => medication.id !== id),
    intakes: intakes.filter(({ medicationId }) => medicationId !== id),
  }));

/** Does nothing if the dose is already taken or no longer planned. */
export const markAsTaken = ({ medicationId, date, time }: DoseKey) =>
  update(({ medications, intakes }) => {
    const key = { medicationId, date, time };
    if (!isDosePending(medications, intakes, key)) return {};
    return { intakes: [...intakes, { ...key, takenAt: new Date().toISOString() }] };
  });

export const unmarkAsTaken = (dose: DoseKey) =>
  update(({ intakes }) => ({ intakes: intakes.filter((intake) => !isSameDose(intake, dose)) }));
