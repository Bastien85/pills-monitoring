import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { syncReminders } from '../reminders';
import { markAsTaken, reload } from '../store';
import type { DoseKey } from '../types';
import { TAKE_ACTION } from './TodayWidget';
import { renderTodayWidget } from './updateWidget';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  if (props.clickAction === TAKE_ACTION) markAsTaken(props.clickActionData as DoseKey);
  else reload();

  props.renderWidget(renderTodayWidget());
  // The periodic update also keeps the reminder window filled when the app is not opened.
  await syncReminders();
}
