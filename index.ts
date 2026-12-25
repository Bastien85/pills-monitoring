import { registerWidgetTaskHandler } from 'react-native-android-widget';

import { registerReminders } from './src/reminders';
import { subscribe } from './src/store';
import { updateWidget } from './src/widget/updateWidget';
import { widgetTaskHandler } from './src/widget/widgetTaskHandler';

registerReminders();
registerWidgetTaskHandler(widgetTaskHandler);
subscribe(updateWidget);

import 'expo-router/entry';
