import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

import i18n from './i18n';
import { getIntakes, getMedications, markAsTaken, subscribe } from './store';
import type { Dose } from './types';
import { isDosePending } from './utils/dose.ts';
import { getUpcomingReminders, type Reminder } from './utils/reminder.ts';

const ACTION_TASK = 'notification-action';
const CATEGORY = 'reminder';
const CHANNEL = 'reminders';
const TAKE_ACTION = 'TAKE';

type ReminderData = { dose: Dose; at: number };

// Background tasks receive the data as a raw JSON string, which expo-notifications only parses
// for listeners and getters.
function getData({ content }: Notifications.NotificationRequest): ReminderData | undefined {
  if (content.data) return content.data as ReminderData;
  const { dataString } = content as { dataString?: string };
  return dataString ? JSON.parse(dataString) : undefined;
}

const isPending = (request: Notifications.NotificationRequest) => {
  const dose = getData(request)?.dose;
  return !!dose && isDosePending(getMedications(), getIntakes(), dose);
};

const scheduleReminder = ({ id, at, dose }: Reminder) =>
  Notifications.scheduleNotificationAsync({
    identifier: id,
    content: {
      title: i18n.t('reminder.title'),
      body: i18n.t('reminder.body', { name: dose.name, time: dose.time }),
      categoryIdentifier: CATEGORY,
      data: { dose, at } satisfies ReminderData,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: at,
      channelId: CHANNEL,
    },
  });

async function alignReminders() {
  const reminders = getUpcomingReminders(getMedications(), getIntakes(), new Date());
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const presented = await Notifications.getPresentedNotificationsAsync();

  const isUpToDate = ({ id, at, dose }: Reminder) =>
    scheduled.some((request) => {
      const data = getData(request);
      return request.identifier === id && data?.at === at && data.dose.name === dose.name;
    });

  // A pending reminder whose time has passed is late, not obsolete: Android may still deliver it.
  const isObsolete = (request: Notifications.NotificationRequest) =>
    !reminders.some(({ id }) => id === request.identifier) &&
    !(isPending(request) && getData(request)!.at <= Date.now());

  for (const reminder of reminders) {
    if (!isUpToDate(reminder)) await scheduleReminder(reminder);
  }
  for (const request of scheduled.filter(isObsolete)) {
    await Notifications.cancelScheduledNotificationAsync(request.identifier);
  }
  for (const { request } of presented) {
    if (!isPending(request)) await Notifications.dismissNotificationAsync(request.identifier);
  }
}

let queue = Promise.resolve();

/** Aligns the notifications with the stored data. Runs one at a time. */
export function syncReminders() {
  queue = queue.then(alignReminders).catch(console.error);
  return queue;
}

async function handleResponse({ actionIdentifier, notification }: Notifications.NotificationResponse) {
  const data = getData(notification.request);
  if (actionIdentifier !== TAKE_ACTION || !data) return;
  markAsTaken(data.dose);
  await syncReminders();
}

export function registerReminders() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  // The task handles the button in the background, the listener in the foreground.
  TaskManager.defineTask<Notifications.NotificationTaskPayload>(ACTION_TASK, async ({ data }) => {
    if ('actionIdentifier' in data) await handleResponse(data);
  });
  Notifications.registerTaskAsync(ACTION_TASK).catch(console.error);
  Notifications.addNotificationResponseReceivedListener(handleResponse);
  subscribe(syncReminders);
}

export async function setupReminders() {
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: i18n.t('reminder.channel'),
    importance: Notifications.AndroidImportance.HIGH,
  });
  await Notifications.setNotificationCategoryAsync(CATEGORY, [
    {
      identifier: TAKE_ACTION,
      buttonTitle: i18n.t('take'),
      options: { opensAppToForeground: false },
    },
  ]);
  await Notifications.requestPermissionsAsync();
  await syncReminders();
}
