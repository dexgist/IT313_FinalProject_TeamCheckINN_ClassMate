import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Alert, Platform, ScrollView, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type Svg from 'react-native-svg';
import { weekdays } from '@/constants/classmate';
import { ClassForm, EventForm } from '@/components/classmate/forms';
import { ActivitiesScreenView, HomeScreenView, ScheduleScreenView, SettingsScreenView, StatisticsScreenView } from '@/components/classmate/screens/main';
import { ClassDetailsScreen, ClassSearchScreen, EventDetailsScreen } from '@/components/classmate/screens/records';
import { ExportScreenView } from '@/components/classmate/screens/export';
import { BottomNavigation, ClearDataDialog, SubHeader, TabHeader } from '@/components/classmate/chrome';
import { s } from '@/components/classmate/styles';
import { BackendPanel } from '@/components/classmate/backend-panel';
import type { ClassItem, EventItem, Page } from '@/types/classmate';
import { useClassMate } from '@/providers/classmate-provider';
import { navigateBack, navigateTo, tabPages } from '@/utils/navigation';
import { cancelAllClassReminders, cancelClassReminders, scheduleClassReminders } from '@/services/class-notifications';
import { startOfWeek, timeInMinutes, weekdayIndex } from '@/utils/classmate';
export function ClassMateApp({ page, recordId = '' }: { page: Page; recordId?: string }) {
  const {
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
  } = useClassMate();
  const selectedId = recordId;
  const selectedRef = useRef(recordId);
  const setSelectedId = (id: string) => { selectedRef.current = id; };
  const [day, setDay] = useState(weekdayIndex());
  const [weekAnchor, setWeekAnchor] = useState(new Date());
  const week = startOfWeek(weekAnchor, weekStartsOn);
  const setWeek = setWeekAnchor;
  const [daily, setDaily] = useState(false);
  const [filter, setFilter] = useState('All types');
  const [byDate, setByDate] = useState(false);
  const [activityMonth, setActivityMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [q, setQ] = useState('');
  const [searchSubject, setSearchSubject] = useState('All subjects');
  const [searchInstructor, setSearchInstructor] = useState('All instructors');
  const [searchRoom, setSearchRoom] = useState('All rooms');
  const [searchDay, setSearchDay] = useState('Any day');
  const [format, setFormat] = useState<'PDF' | 'Image'>('PDF');
  const [exportDay, setExportDay] = useState(false);
  const [modal, setModal] = useState(false);
  const [clock, setClock] = useState(new Date());
  const systemColorScheme = useColorScheme();
  const darkMode = theme === 'Dark' || (theme === 'System' && systemColorScheme === 'dark');

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const topTabPages = tabPages;
  const go = (nextPage: Page) => {
    navigateTo(router, nextPage, selectedRef.current);
  };
  const back = () => navigateBack(router);
  const chosen = classes.find((item) => item.id === selectedId);
  const chosenEvent = events.find((item) => item.id === selectedId);
  const todayClasses = classes
    .filter((item) => item.days.includes(weekdayIndex()))
    .sort((a, b) => timeInMinutes(a.start) - timeInMinutes(b.start));
  const nowMinutes = clock.getHours() * 60 + clock.getMinutes();
  const completedToday = todayClasses.filter((item) => timeInMinutes(item.end) <= nowMinutes).length;
  const upcoming = events
    .filter((item) => !item.done)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const subjects = [...new Set(classes.map((item) => item.subject))];
  const instructors = [...new Set(classes.map((item) => item.instructor))];
  const rooms = [...new Set(classes.map((item) => item.room))];
  const searchResults = classes.filter((item) =>
    (!q || [item.subject, item.instructor, item.room].some((value) => value.toLowerCase().includes(q.toLowerCase())))
    && (searchSubject === 'All subjects' || item.subject === searchSubject)
    && (searchInstructor === 'All instructors' || item.instructor === searchInstructor)
    && (searchRoom === 'All rooms' || item.room === searchRoom)
    && (searchDay === 'Any day' || item.days.includes(weekdays.indexOf(searchDay as typeof weekdays[number]))),
  );
  const weekDayIndices = weekStartsOn === 'Monday' ? [0, 1, 2, 3, 4, 5, 6] : [6, 0, 1, 2, 3, 4, 5];
  const visibleDays = weekDayIndices
    .filter((index) => showWeekends || index < 5)
    .map((index) => ({ name: weekdays[index], index }));
  const selectedDate = new Date(week.getTime() + weekDayIndices.indexOf(day) * 86400000);
  const scheduleStartHour = Math.min(8, ...classes.map((item) => Math.floor(timeInMinutes(item.start) / 60)));
  const scheduleEndHour = Math.max(18, ...classes.map((item) => Math.ceil(timeInMinutes(item.end) / 60)));
  const scheduleHours = Array.from(
    { length: scheduleEndHour - scheduleStartHour + 1 },
    (_, index) => scheduleStartHour + index,
  );

  const saveClass = async (item: ClassItem) => {
    const previous = classes.find((saved) => saved.id === item.id);
    let notificationIds: string[] = [];
    let permissionDenied = false;
    let schedulingFailed = false;

    try {
      const scheduled = await scheduleClassReminders(item);
      if (scheduled === null) permissionDenied = true;
      else notificationIds = scheduled;
    } catch {
      schedulingFailed = true;
    }

    await cancelClassReminders(previous);
    const savedItem = { ...item, notificationIds };
    setClasses((current) => current.some((saved) => saved.id === item.id)
      ? current.map((saved) => saved.id === item.id ? savedItem : saved)
      : [...current, savedItem]);
    if (page === 'Edit class') back(); else go('Schedule');

    if (permissionDenied) {
      Alert.alert('Notifications are off', 'The class was saved, but reminders need notification permission. Enable notifications for ClassMate in your device settings, then save the class again.');
    } else if (schedulingFailed) {
      Alert.alert('Reminder unavailable', 'The class was saved, but its reminder could not be scheduled. Edit and save the class to try again.');
    }
  };
  const removeClass = (item: ClassItem) => Alert.alert('Delete class?', `Delete ${item.subject}?`, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: () => {
        void cancelClassReminders(item);
        setClasses((current) => current.filter((saved) => saved.id !== item.id));
        go('Schedule');
      },
    },
  ]);
  const saveEvent = (item: EventItem) => {
    setEvents((current) => current.some((saved) => saved.id === item.id)
      ? current.map((saved) => saved.id === item.id ? item : saved)
      : [...current, item]);
    if (page === 'Edit event') back(); else go('Exams & activities');
  };
  const removeEvent = (item: EventItem) => Alert.alert('Delete event?', `Delete ${item.title}?`, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: () => {
        setEvents((current) => current.filter((saved) => saved.id !== item.id));
        go('Exams & activities');
      },
    },
  ]);
  const exportSchedule = async () => {
    const days = exportDay ? [day] : [0, 1, 2, 3, 4, 5, 6];
    const rows = days.map((index) => {
      const dayClasses = classes
        .filter((item) => item.days.includes(index))
        .sort((a, b) => timeInMinutes(a.start) - timeInMinutes(b.start));
      const cards = dayClasses.map((item) => `
        <div class="class" style="border-left-color:${item.color}">
          <b>${item.subject}</b>
          <p>${item.start}–${item.end} · ${item.instructor}</p>
          <p>${item.room}</p>
        </div>
      `).join('');
      return `<h2>${weekdays[index]}</h2>${cards || '<p>No classes</p>'}`;
    }).join('');
    const html = `
      <html>
        <head>
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <style>
            body { font-family: Arial; color: #192641; padding: 24px; }
            h1 { color: #4361EE; }
            .class { padding: 12px; margin: 8px 0; background: #f4f6fc; border-left: 5px solid; border-radius: 10px; }
            p { margin: 5px 0; color: #7888a6; }
          </style>
        </head>
        <body>
          <h1>ClassMate</h1>
          <p>${displayName} · ${semester}</p>
          <p>Your campus day, organized.</p>
          ${rows}
        </body>
      </html>
    `;

    try {
      const file = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle: 'Export timetable' });
      } else {
        await Print.printAsync({ html });
      }
    } catch {
      Alert.alert('Export unavailable', 'Please try again on your device.');
    }
  };

  const svgRef = useRef<Svg | null>(null);
  const exportImage = async () => {
    try {
      const svg = svgRef.current;
      if (!svg?.toDataURL) throw new Error('Image capture is unavailable');
      const base64 = await new Promise<string>((resolve, reject) => {
        try {
          svg.toDataURL((value: string) => value ? resolve(value) : reject(new Error('No image data')), {
            format: 'png',
            quality: 1,
          });
        } catch (error) {
          reject(error);
        }
      });

      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = `data:image/png;base64,${base64}`;
        link.download = 'classmate-timetable.png';
        link.click();
        return;
      }

      const uri = `${FileSystem.cacheDirectory}classmate-timetable.png`;
      await FileSystem.writeAsStringAsync(uri, base64, { encoding: FileSystem.EncodingType.Base64 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Export timetable' });
      } else {
        Alert.alert('Image saved', uri);
      }
    } catch {
      Alert.alert('Export unavailable', 'Please try again on your device.');
    }
  };

  const pageTitles: Partial<Record<Page, string>> = {
    'Add class': 'Add a class',
    'Add an event': 'Add an event',
  };
  const title = pageTitles[page] ?? page;
  const isTab = topTabPages.includes(page);
  return <SafeAreaView style={[s.safe,darkMode&&{backgroundColor:'#172033'}]} edges={['top','left','right']}><StatusBar style={darkMode?'light':'dark'}/><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.scroll}>
    {!ready?<View style={s.center}><Text style={s.h1}>ClassMate</Text></View>:<>
    {!isTab && (
      <SubHeader
        title={title}
        subtitle={
          page === 'Edit class' ? `${chosen?.subject || ''} · Unsaved changes`
            : page === 'Edit event' ? `${chosenEvent?.title || ''} · Unsaved changes`
              : page === 'Add class' ? 'Make room for what’s next.'
                : page === 'Add an event' ? 'Keep every deadline in sight.'
                  : page === 'Export timetable' ? 'Take your schedule with you.' : ''
        }
        onBack={back}
      />
    )}
    {isTab && (
      <TabHeader
        page={page}
        onSearch={() => go('Find a class')}
        onNotifications={() => Alert.alert('Notifications', 'You’re all caught up.')}
      />
    )}
    {page === 'Home' && (
      <HomeScreenView
        name={displayName}
        now={clock}
        classes={todayClasses}
        events={upcoming}
        completedCount={completedToday}
        timeFormat={timeFormat}
        onSchedule={() => { setDay(weekdayIndex()); go('Schedule'); }}
        onActivities={() => go('Exams & activities')}
        onAddClass={() => go('Add class')}
        onOpenClass={(item) => { setSelectedId(item.id); setDay(weekdayIndex()); go('Class details'); }}
        onOpenEvent={(item) => { setSelectedId(item.id); go('Event details'); }}
      />
    )}
    {page === 'Schedule' && (
      <ScheduleScreenView
        classes={classes}
        subjects={subjects}
        visibleDays={visibleDays}
        weekDayIndices={weekDayIndices}
        week={week}
        day={day}
        daily={daily}
        timeFormat={timeFormat}
        hours={scheduleHours}
        startHour={scheduleStartHour}
        endHour={scheduleEndHour}
        onSetDay={setDay}
        onSetDaily={setDaily}
        onMoveWeek={(offset) => setWeek((current) => new Date(current.getTime() + offset * 7 * 86400000))}
        onAddClass={() => go('Add class')}
        onExport={() => go('Export timetable')}
        onOpenClass={(item) => { setSelectedId(item.id); go('Class details'); }}
      />
    )}
    {page === 'Exams & activities' && (
      <ActivitiesScreenView
        month={activityMonth}
        week={week}
        day={day}
        weekDayIndices={weekDayIndices}
        visibleDays={visibleDays}
        byDate={byDate}
        filter={filter}
        events={upcoming}
        timeFormat={timeFormat}
        onMoveMonth={(offset) => {
          const month = new Date(activityMonth.getFullYear(), activityMonth.getMonth() + offset, 1);
          setActivityMonth(month);
          setWeek(startOfWeek(month, weekStartsOn));
          setDay(weekStartsOn === 'Sunday' ? 6 : 0);
        }}
        onSetDay={setDay}
        onSetByDate={setByDate}
        onSetFilter={setFilter}
        onAddEvent={() => go('Add an event')}
        onOpenEvent={(item) => { setSelectedId(item.id); go('Event details'); }}
      />
    )}
    {page === 'Statistics' && (
      <StatisticsScreenView
        classes={classes}
        subjects={subjects}
        week={week}
        onMoveWeek={(offset) => setWeek((current) => new Date(current.getTime() + offset * 7 * 86400000))}
      />
    )}
    {page === 'Settings' && <BackendPanel key={backend.url} backend={backend} />}
    {page === 'Settings' && (
      <SettingsScreenView
        displayName={displayName}
        semester={semester}
        theme={theme}
        timeFormat={timeFormat}
        weekStartsOn={weekStartsOn}
        showWeekends={showWeekends}
        onChangeName={setDisplayName}
        onChangeSemester={setSemester}
        onChangeTheme={setTheme}
        onToggleTimeFormat={() => setTimeFormat((value) => value === '24-hour' ? '12-hour' : '24-hour')}
        onToggleWeekStartsOn={() => setWeekStartsOn((value) => value === 'Monday' ? 'Sunday' : 'Monday')}
        onToggleWeekends={setShowWeekends}
        onExport={() => go('Export timetable')}
        onClearData={() => setModal(true)}
      />
    )}
    {['Add class', 'Edit class'].includes(page) && <ClassForm initial={page === 'Edit class' ? chosen : undefined} allClasses={classes} onSave={saveClass} timeFormat={timeFormat} onCancel={back} />}
    {['Add an event', 'Edit event'].includes(page) && <EventForm initial={page === 'Edit event' ? chosenEvent : undefined} subjects={subjects} onSave={saveEvent} onCancel={back} />}
    {page === 'Class details' && chosen && (
      <ClassDetailsScreen
        item={chosen}
        day={day}
        date={selectedDate}
        timeFormat={timeFormat}
        onEdit={() => go('Edit class')}
        onDelete={() => removeClass(chosen)}
      />
    )}
    {page === 'Event details' && chosenEvent && (
      <EventDetailsScreen
        item={chosenEvent}
        timeFormat={timeFormat}
        onEdit={() => go('Edit event')}
        onDelete={() => removeEvent(chosenEvent)}
        onToggleComplete={(done) => setEvents((current) => current.map((item) => item.id === chosenEvent.id ? { ...item, done } : item))}
      />
    )}
    {page === 'Find a class' && (
      <ClassSearchScreen
        query={q}
        subject={searchSubject}
        instructor={searchInstructor}
        room={searchRoom}
        day={searchDay}
        subjects={subjects}
        instructors={instructors}
        rooms={rooms}
        results={searchResults}
        timeFormat={timeFormat}
        onQueryChange={setQ}
        onSubjectChange={setSearchSubject}
        onInstructorChange={setSearchInstructor}
        onRoomChange={setSearchRoom}
        onDayChange={setSearchDay}
        onReset={() => { setQ(''); setSearchSubject('All subjects'); setSearchInstructor('All instructors'); setSearchRoom('All rooms'); setSearchDay('Any day'); }}
        onOpenClass={(item) => { setSelectedId(item.id); go('Class details'); }}
      />
    )}
    {page === 'Export timetable' && (
      <ExportScreenView
        classes={classes}
        displayName={displayName}
        semester={semester}
        day={day}
        selectedDate={selectedDate}
        timeFormat={timeFormat}
        format={format}
        daily={exportDay}
        startHour={scheduleStartHour}
        endHour={scheduleEndHour}
        imageRef={svgRef}
        onChangeDaily={setExportDay}
        onChangeFormat={setFormat}
        onOpenClass={(item) => { setSelectedId(item.id); go('Class details'); }}
        onExport={format === 'Image' ? exportImage : exportSchedule}
      />
    )}
    </>}
    </ScrollView>
    {isTab && (
      <BottomNavigation
        activePage={page}
        onSelect={go}
      />
    )}
    {modal && (
      <ClearDataDialog
        classCount={classes.length}
        eventCount={events.length}
        onKeep={() => setModal(false)}
        onClear={() => {
          void cancelAllClassReminders(classes);
          setClasses([]);
          setEvents([]);
          setShowWeekends(true);
          setTheme('Light');
          setTimeFormat('24-hour');
          setWeekStartsOn('Monday');
          setDisplayName('Alex Johnson');
          setSemester('Fall semester · 2026');
          setModal(false);
        }}
      />
    )}
  </SafeAreaView>;
}



