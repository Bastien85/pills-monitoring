import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { ColorPicker } from '../components/ColorPicker';
import { FormSection } from '../components/FormSection';
import { FrequencyPicker } from '../components/FrequencyPicker';
import { TimesPicker } from '../components/TimesPicker';
import {
  addMedication,
  findMedication,
  removeMedication,
  updateMedication,
} from '../store';
import { colors } from '../theme';
import type { MedicationDraft } from '../types';
import { getDraftError, type DraftError } from '../utils/medication.ts';

const EMPTY_DRAFT: MedicationDraft = {
  name: '',
  color: 'coral',
  times: ['08:00'],
  frequency: { type: 'daily' },
};

export default function MedicationScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [draft, setDraft] = useState<MedicationDraft>(() => findMedication(id) ?? EMPTY_DRAFT);
  const [error, setError] = useState<DraftError>();

  const onChange = (changes: Partial<MedicationDraft>) => {
    setDraft((current) => ({ ...current, ...changes }));
    setError(undefined);
  };

  const onSave = () => {
    const draftError = getDraftError(draft);
    if (draftError) return setError(draftError);

    const medication = { ...draft, name: draft.name.trim() };
    if (id) updateMedication(id, medication);
    else addMedication(medication);
    router.back();
  };

  const onConfirmDelete = () => {
    if (id) removeMedication(id);
    router.back();
  };

  const onDelete = () =>
    Alert.alert(t('deleteDialog.title', { name: draft.name }), t('deleteDialog.text'), [
      { text: t('deleteDialog.cancel'), style: 'cancel' },
      { text: t('deleteDialog.confirm'), style: 'destructive', onPress: onConfirmDelete },
    ]);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={styles.screen}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 16 }]}
      >
        <Stack.Screen options={{ title: t(id ? 'form.editTitle' : 'form.createTitle') }} />
        <FormSection title={t('form.name')}>
          <TextInput
            accessibilityLabel={t('form.name')}
            style={styles.input}
            value={draft.name}
            placeholder={t('form.namePlaceholder')}
            placeholderTextColor={colors.textMuted}
            onChangeText={(name) => onChange({ name })}
          />
        </FormSection>
        <FormSection title={t('form.frequency')}>
          <FrequencyPicker
            value={draft.frequency}
            onChange={(frequency) => onChange({ frequency })}
          />
        </FormSection>
        <FormSection title={t('form.times')}>
          <TimesPicker value={draft.times} onChange={(times) => onChange({ times })} />
        </FormSection>
        <FormSection title={t('form.color')}>
          <ColorPicker value={draft.color} onChange={(color) => onChange({ color })} />
        </FormSection>
        {error && <Text style={styles.error}>{t(`errors.${error}`)}</Text>}
        <Button label={t('form.save')} onPress={onSave} />
        {id && <Button variant="danger" label={t('form.delete')} onPress={onDelete} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { gap: 12, padding: 16 },
  input: {
    padding: 14,
    borderRadius: 14,
    fontSize: 18,
    color: colors.text,
    backgroundColor: colors.background,
  },
  error: { fontSize: 15, fontWeight: '600', textAlign: 'center', color: colors.danger },
});
