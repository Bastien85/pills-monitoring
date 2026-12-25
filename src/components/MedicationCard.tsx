import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, medicationColors } from '../theme';
import type { Medication } from '../types';
import { describeFrequency } from '../utils/medication.ts';

type Props = { medication: Medication; onPress: () => void };

export function MedicationCard({ medication, onPress }: Props) {
  const { t } = useTranslation();
  const { name, color, times, frequency } = medication;

  return (
    <Pressable accessibilityRole="button" style={styles.card} onPress={onPress}>
      <View style={[styles.pill, { backgroundColor: medicationColors[color] }]} />
      <View style={styles.content}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.details}>{describeFrequency(frequency, t)}</Text>
        <Text style={styles.details}>{times.join(' · ')}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 24,
    backgroundColor: colors.surface,
  },
  pill: { width: 14, height: 44, borderRadius: 7 },
  content: { flex: 1, gap: 2 },
  name: { fontSize: 18, fontWeight: '700', color: colors.text },
  details: { fontSize: 14, color: colors.textMuted },
});
