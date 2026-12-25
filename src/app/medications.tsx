import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { MedicationCard } from '../components/MedicationCard';
import { useMedications } from '../store';
import type { Medication } from '../types';

export default function MedicationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const medications = useMedications();

  const onAdd = () => router.navigate('/medication');

  const renderMedication = ({ item }: { item: Medication }) => (
    <MedicationCard
      medication={item}
      onPress={() => router.navigate({ pathname: '/medication', params: { id: item.id } })}
    />
  );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
      <Stack.Screen options={{ title: t('list.title') }} />
      <FlatList
        data={medications}
        keyExtractor={({ id }) => id}
        renderItem={renderMedication}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title={t('list.emptyTitle')} text={t('list.emptyText')} />}
      />
      <Button label={t('list.add')} onPress={onAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  list: { flexGrow: 1, gap: 12, paddingVertical: 8 },
});
