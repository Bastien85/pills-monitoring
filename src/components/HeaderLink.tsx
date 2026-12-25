import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../theme';

export function HeaderLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" hitSlop={12} onPress={onPress}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '700', color: colors.primary },
});
