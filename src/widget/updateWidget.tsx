import { requestWidgetUpdate } from 'react-native-android-widget';

import { getIntakes, getMedications } from '../store';
import { toLocalDate } from '../utils/date.ts';
import { getDoses } from '../utils/dose.ts';
import { TODAY_WIDGET, TodayWidget } from './TodayWidget';

export const renderTodayWidget = () => (
  <TodayWidget doses={getDoses(getMedications(), getIntakes(), toLocalDate(new Date()))} />
);

export const updateWidget = () =>
  requestWidgetUpdate({ widgetName: TODAY_WIDGET, renderWidget: renderTodayWidget }).catch(
    console.error,
  );
