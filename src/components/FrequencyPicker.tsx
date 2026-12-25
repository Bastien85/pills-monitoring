import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import type { Frequency } from '../types';
import { formatShortDate, parseLocalDate, toLocalDate } from '../utils/date.ts';
import { clampInterval, MIN_INTERVAL, toggleDay, WEEK_DAYS } from '../utils/medication.ts';
import { Chip } from './Chip';

type Props = { value: Frequency; onChange: (frequency: Frequency) => void };

const TYPES: Frequency['type'][] = ['daily', 'weekdays', 'interval'];

function createFrequency(type: Frequency['type']): Frequency {
  switch (type) {
    case 'daily':
      return { type };
    case 'weekdays':
      return { type, days: [] };
    case 'interval':
      return { type, every: MIN_INTERVAL, startDate: toLocalDate(new Date()) };
  }
}

export function FrequencyPicker({ value, onChange }: Props) {
  const { t } = useTranslation();

  const onSelectType = (type: Frequency['type']) => {
    if (type !== value.type) onChange(createFrequency(type));
  };

  const renderType = (type: Frequency['type']) => (
    <Chip
      key={type}
      label={t(`frequency.${type}`)}
      selected={type === value.type}
      onPress={() => onSelectType(type)}
    />
  );

  return (
    <>
      <View style={styles.wrap}>{TYPES.map(renderType)}</View>
      {value.type === 'weekdays' && <WeekDays value={value} onChange={onChange} />}
      {value.type === 'interval' && <Interval value={value} onChange={onChange} />}
    </>
  );
}

type WeekDaysProps = Props & { value: Extract<Frequency, { type: 'weekdays' }> };

function WeekDays({ value, onChange }: WeekDaysProps) {
  const { t } = useTranslation();

  const renderDay = (day: number) => (
    <Chip
      key={day}
      label={t(`days.initial.${day}`)}
      accessibilityLabel={t(`days.short.${day}`)}
      selected={value.days.includes(day)}
      onPress={() => onChange({ ...value, days: toggleDay(value.days, day) })}
    />
  );

  return <View style={styles.days}>{WEEK_DAYS.map(renderDay)}</View>;
}

type IntervalProps = Props & { value: Extract<Frequency, { type: 'interval' }> };

function Interval({ value, onChange }: IntervalProps) {
  const { t } = useTranslation();

  const onStep = (step: number) => onChange({ ...value, every: clampInterval(value.every + step) });

  const onPickStartDate = () =>
    DateTimePickerAndroid.open({
      mode: 'date',
      value: parseLocalDate(value.startDate),
      onValueChange: (_, date) => onChange({ ...value, startDate: toLocalDate(date) }),
    });

  return (
    <>
      <View style={styles.stepper}>
        <Chip label="−" accessibilityLabel={t('form.less')} onPress={() => onStep(-1)} />
        <Text style={styles.every}>{t('form.every', { every: value.every })}</Text>
        <Chip label="+" accessibilityLabel={t('form.more')} onPress={() => onStep(1)} />
      </View>
      <Chip
        label={t('form.startDate', { date: formatShortDate(value.startDate) })}
        onPress={onPickStartDate}
      />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  every: { fontSize: 16, fontWeight: '600', color: colors.text },
});
