import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { parseLocalTime, toLocalTime } from '../utils/date.ts';
import { addTime } from '../utils/medication.ts';
import { Chip } from './Chip';

type Props = { value: string[]; onChange: (times: string[]) => void };

export function TimesPicker({ value, onChange }: Props) {
  const { t } = useTranslation();

  const onAdd = () =>
    DateTimePickerAndroid.open({
      mode: 'time',
      is24Hour: true,
      value: parseLocalTime('12:00'),
      onValueChange: (_, date) => onChange(addTime(value, toLocalTime(date))),
    });

  const onRemove = (time: string) => onChange(value.filter((current) => current !== time));

  const renderTime = (time: string) => (
    <Chip
      key={time}
      label={`${time}  ✕`}
      accessibilityLabel={t('form.removeTime', { time })}
      onPress={() => onRemove(time)}
    />
  );

  return (
    <View style={styles.wrap}>
      {value.map(renderTime)}
      <Chip label={t('form.addTime')} onPress={onAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
