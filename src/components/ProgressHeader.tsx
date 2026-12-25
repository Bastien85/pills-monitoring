import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import type { Dose } from '../types';

type Props = { title: string; doses: Dose[] };

export function ProgressHeader({ title, doses }: Props) {
  const { t } = useTranslation();
  const total = doses.length;
  const taken = doses.filter(({ takenAt }) => takenAt).length;
  const label =
    taken === total ? t('todayScreen.allTaken') : t('todayScreen.progress', { taken, total });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${(taken / total) * 100}%` }]} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10, padding: 20, borderRadius: 24, backgroundColor: colors.primary },
  title: { fontSize: 20, fontWeight: '700', color: colors.onPrimary },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.primaryDark },
  bar: { height: '100%', borderRadius: 4, backgroundColor: colors.onPrimary },
  label: { fontSize: 15, fontWeight: '600', color: colors.onPrimary },
});
