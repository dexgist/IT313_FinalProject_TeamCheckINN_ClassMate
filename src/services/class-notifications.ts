import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import type { ClassItem } from '@/types/classmate';

const classChannelId = 'class-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function requestClassNotificationPermission() {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(classChannelId, {
      name: 'Class reminders',
      description: 'Notifications when a scheduled class starts',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      enableVibrate: true,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleClassReminders(item: ClassItem): Promise<string[] | null> {
  if (!item.reminderEnabled) return [];

  const permissionGranted = await requestClassNotificationPermission();
  if (!permissionGranted) return null;

  const [hour, minute] = item.start.split(':').map(Number);
  const scheduledIds: string[] = [];

  try {
    for (const mondayBasedDay of item.days) {
      const weekday = (mondayBasedDay + 1) % 7 + 1;
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: `${item.subject} is starting`,
          body: `${item.start} · ${item.instructor}${item.room ? ` · ${item.room}` : ''}`,
          sound: true,
          data: { classMateClassId: item.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour,
          minute,
          ...(Platform.OS === 'android' ? { channelId: classChannelId } : {}),
        },
      });
      scheduledIds.push(identifier);
    }

    return scheduledIds;
  } catch (error) {
    await cancelClassReminders({ ...item, notificationIds: scheduledIds });
    throw error;
  }
}

export async function cancelClassReminders(item?: ClassItem) {
  const notificationIds = item?.notificationIds ?? [];
  await Promise.allSettled(
    notificationIds.map((identifier) => Notifications.cancelScheduledNotificationAsync(identifier)),
  );
}

export async function cancelAllClassReminders(classes: ClassItem[]) {
  await Promise.all(classes.map((item) => cancelClassReminders(item)));
}
