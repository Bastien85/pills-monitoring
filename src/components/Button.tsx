import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../theme';

type Props = { label: string; onPress: () => void; variant?: 'primary' | 'danger' };

export function Button({ label, onPress, variant = 'primary' }: Props) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, isPrimary && styles.primary, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={[styles.label, isPrimary && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: 16, borderRadius: 18, alignItems: 'center' },
  primary: { backgroundColor: colors.primary },
  pressed: { opacity: 0.7 },
  label: { fontSize: 16, fontWeight: '700', color: colors.danger },
  primaryLabel: { color: colors.onPrimary },
});
