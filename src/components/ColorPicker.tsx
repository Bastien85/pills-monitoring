import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, medicationColors, type MedicationColor } from '../theme';

type Props = { value: MedicationColor; onChange: (color: MedicationColor) => void };

const COLOR_NAMES = Object.keys(medicationColors) as MedicationColor[];

export function ColorPicker({ value, onChange }: Props) {
  const { t } = useTranslation();

  const renderColor = (color: MedicationColor) => (
    <Pressable
      key={color}
      accessibilityRole="button"
      accessibilityLabel={t(`colors.${color}`)}
      accessibilityState={{ selected: color === value }}
      style={[styles.ring, color === value && styles.selected]}
      onPress={() => onChange(color)}
    >
      <View style={[styles.swatch, { backgroundColor: medicationColors[color] }]} />
    </Pressable>
  );

  return <View style={styles.row}>{COLOR_NAMES.map(renderColor)}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  ring: { padding: 4, borderRadius: 24, borderWidth: 2, borderColor: colors.surface },
  selected: { borderColor: colors.primary },
  swatch: { width: 32, height: 32, borderRadius: 16 },
});
