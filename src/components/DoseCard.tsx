import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, medicationColors } from '../theme';
import type { Dose } from '../types';
import { toLocalTime } from '../utils/date.ts';

type Props = { dose: Dose; onTake: () => void; onUndo: () => void };

export function DoseCard({ dose, onTake, onUndo }: Props) {
  const { t } = useTranslation();
  const { name, time, color, takenAt } = dose;
  const takenTime = takenAt && toLocalTime(new Date(takenAt));

  return (
    <View style={styles.card}>
      <View style={[styles.pill, { backgroundColor: medicationColors[color] }]} />
      <View style={styles.content}>
        <Text style={styles.time}>{time}</Text>
        <Text style={styles.name}>{name}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          takenTime
            ? t('todayScreen.undoLabel', { name, time: takenTime })
            : t('todayScreen.takeLabel', { name, time })
        }
        style={({ pressed }) => [
          styles.button,
          takenTime && styles.takenButton,
          pressed && styles.pressed,
        ]}
        onPress={takenTime ? onUndo : onTake}
      >
        <Text style={[styles.label, takenTime && styles.takenLabel]}>
          {takenTime ? `✓ ${t('takenAt')} ${takenTime}` : t('take')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 24,
    backgroundColor: colors.surface,
  },
  pill: { width: 14, height: 44, borderRadius: 7 },
  content: { flex: 1, gap: 2 },
  time: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  name: { fontSize: 18, fontWeight: '700', color: colors.text },
  button: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 18,
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  takenButton: { backgroundColor: colors.successSurface },
  pressed: { opacity: 0.7 },
  label: { fontSize: 15, fontWeight: '700', color: colors.onPrimary },
  takenLabel: { color: colors.success },
});
