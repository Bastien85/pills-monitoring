import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

type Props = { title: string; text: string };

export function EmptyState({ title, text }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  text: { fontSize: 16, textAlign: 'center', color: colors.textMuted },
});
