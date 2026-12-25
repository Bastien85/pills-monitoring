import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { DoseCard } from '../components/DoseCard';
import { EmptyState } from '../components/EmptyState';
import { HeaderLink } from '../components/HeaderLink';
import { PermissionBanner } from '../components/PermissionBanner';
import { ProgressHeader } from '../components/ProgressHeader';
import { useToday } from '../hooks/useToday';
import { markAsTaken, unmarkAsTaken, useIntakes, useMedications } from '../store';
import type { Dose } from '../types';
import { formatLongDate } from '../utils/date.ts';
import { getDoses } from '../utils/dose.ts';

export default function TodayScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const medications = useMedications();
  const doses = getDoses(medications, useIntakes(), today);

  const onOpenMedications = () => router.navigate('/medications');
  const onAdd = () => router.navigate('/medication');

  const onUndo = (dose: Dose) =>
    Alert.alert(
      t('undoDialog.title'),
      t('undoDialog.text', { name: dose.name, time: dose.time }),
      [
        { text: t('undoDialog.cancel'), style: 'cancel' },
        { text: t('undoDialog.confirm'), onPress: () => unmarkAsTaken(dose) },
      ],
    );

  const renderHeaderRight = () => (
    <HeaderLink label={t('todayScreen.medications')} onPress={onOpenMedications} />
  );

  const renderDose = ({ item }: { item: Dose }) => (
    <DoseCard dose={item} onTake={() => markAsTaken(item)} onUndo={() => onUndo(item)} />
  );

  const renderHeader = () => (
    <ProgressHeader
      title={formatLongDate(today, i18n.resolvedLanguage ?? 'fr')}
      doses={doses}
    />
  );

  const renderEmpty = () => {
    const key = medications.length ? 'todayScreen' : 'list';
    return <EmptyState title={t(`${key}.emptyTitle`)} text={t(`${key}.emptyText`)} />;
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
      <Stack.Screen options={{ title: t('today'), headerRight: renderHeaderRight }} />
      <PermissionBanner />
      <FlatList
        data={doses}
        keyExtractor={({ medicationId, time }) => `${medicationId}-${time}`}
        renderItem={renderDose}
        contentContainerStyle={styles.list}
        ListHeaderComponent={doses.length ? renderHeader() : undefined}
        ListEmptyComponent={renderEmpty()}
      />
      {!medications.length && <Button label={t('list.add')} onPress={onAdd} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  list: { flexGrow: 1, gap: 12, paddingVertical: 8 },
});
