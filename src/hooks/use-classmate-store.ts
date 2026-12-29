import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { storageKey } from '@/constants/classmate';
import type { ClassItem, EventItem } from '@/types/classmate';
import { createSampleEvents, sampleClasses } from '@/utils/classmate';
import { useClassMateBackend } from '@/hooks/use-classmate-backend';
import { portableSnapshot, type Snapshot } from '@/services/classmate-api';
import { cancelClassReminders } from '@/services/class-notifications';

export type TimeFormat = '24-hour' | '12-hour';
export type WeekStart = 'Monday' | 'Sunday';

export function useClassMateStore() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [showWeekends, setShowWeekends] = useState(true);
  const [theme, setTheme] = useState('Light');
  const [timeFormat, setTimeFormat] = useState<TimeFormat>('24-hour');
  const [weekStartsOn, setWeekStartsOn] = useState<WeekStart>('Monday');
  const [displayName, setDisplayName] = useState('Alex Johnson');
  const [semester, setSemester] = useState('Fall semester · 2026');
  const [ready, setReady] = useState(false);

  function applySnapshot(snapshot: Snapshot) {
    for (const previous of classes) {
      const next = snapshot.classes.find((c) => c.id === previous.id);
      if (!next || !next.reminderEnabled || previous.start !== next.start
        || previous.subject !== next.subject || previous.instructor !== next.instructor
        || previous.room !== next.room || JSON.stringify(previous.days) !== JSON.stringify(next.days)) {
        void cancelClassReminders(previous);
      }
    }
    setClasses((current) => snapshot.classes.map((item) => {
      const previous = current.find((c) => c.id === item.id);
      const sameReminder = previous && previous.reminderEnabled === item.reminderEnabled
        && previous.start === item.start && previous.subject === item.subject
        && previous.instructor === item.instructor && previous.room === item.room
        && JSON.stringify(previous.days) === JSON.stringify(item.days);
      return { ...item, notificationIds: sameReminder ? previous.notificationIds : [] };
    }));
    setEvents(snapshot.events);
  }

  const backend = useClassMateBackend(ready, portableSnapshot(classes, events), applySnapshot);

  useEffect(() => {
    async function load() {
      try {
        const stored = await AsyncStorage.getItem(storageKey);
        if (!stored) {
          setClasses(sampleClasses);
          setEvents(createSampleEvents());
          return;
        }

        const data = JSON.parse(stored);
        setClasses(Array.isArray(data.classes)
          ? data.classes.map((item: ClassItem) => ({
            ...item,
            reminderEnabled: item.reminderEnabled === true,
            notificationIds: Array.isArray(item.notificationIds) ? item.notificationIds : [],
          }))
          : []);
        setEvents(Array.isArray(data.events) ? data.events : []);
        setShowWeekends(data.showWeekends !== false);
        setTheme(data.theme || 'Light');
        setTimeFormat(data.timeFormat === '12-hour' ? '12-hour' : '24-hour');
        setWeekStartsOn(data.weekStartsOn === 'Sunday' ? 'Sunday' : 'Monday');
        setDisplayName(data.displayName || 'Alex Johnson');
        setSemester(data.semester || 'Fall semester · 2026');
      } catch {
        setClasses([]);
        setEvents([]);
      } finally {
        setReady(true);
      }
    }

    void load();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const data = { classes, events, showWeekends, theme, timeFormat, weekStartsOn, displayName, semester };
    void AsyncStorage.setItem(storageKey, JSON.stringify(data)).catch(() => {});
  }, [classes, displayName, events, ready, semester, showWeekends, theme, timeFormat, weekStartsOn]);

  return {
    classes,
    setClasses,
    events,
    setEvents,
    showWeekends,
    setShowWeekends,
    theme,
    setTheme,
    timeFormat,
    setTimeFormat,
    weekStartsOn,
    setWeekStartsOn,
    displayName,
    setDisplayName,
    semester,
    setSemester,
    ready,
    backend,
  };
}
