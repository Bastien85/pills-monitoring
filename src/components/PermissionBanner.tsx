import { getPermissionsAsync } from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, Text } from 'react-native';

import { useForeground } from '../hooks/useForeground';
import { colors } from '../theme';

/** Warns when Android blocks the notifications. Checked each time the app becomes active. */
export function PermissionBanner() {
  const { t } = useTranslation();
  const [isBlocked, setIsBlocked] = useState(false);

  const refresh = useCallback(() => {
    getPermissionsAsync()
      .then(({ granted }) => setIsBlocked(!granted))
      .catch(console.error);
  }, []);

  useEffect(refresh, [refresh]);
  useForeground(refresh);

  if (!isBlocked) return null;

  return (
    <Pressable accessibilityRole="button" style={styles.banner} onPress={Linking.openSettings}>
      <Text style={styles.text}>{t('permission.text')}</Text>
      <Text style={styles.action}>{t('permission.action')}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.dangerSurface,
  },
  text: { flex: 1, fontSize: 14, color: colors.text },
  action: { fontSize: 15, fontWeight: '700', color: colors.danger },
});
