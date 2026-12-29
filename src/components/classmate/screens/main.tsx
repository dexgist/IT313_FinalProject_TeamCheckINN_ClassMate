import React from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { C, weekdays, weekdayLetters } from '@/constants/classmate';
import type { ClassItem, EventItem } from '@/types/classmate';
import {
  dateKey,
  durationInHours,
  formatDate,
  formatTime,
  isoWeekNumber,
  timeInMinutes,
} from '@/utils/classmate';
import { Button, ClassCard, Empty, EventCard, Segment } from '../components';
import { s } from '../styles';

type TimeFormat = '24-hour' | '12-hour';
type ClassAction = (item: ClassItem) => void;
type EventAction = (item: EventItem) => void;
type VisibleDay = { name: string; index: number };

export function HomeScreenView({
  name,
  now,
  classes,
  events,
  completedCount,
  timeFormat,
  onSchedule,
  onActivities,
  onAddClass,
  onOpenClass,
  onOpenEvent,
}: {
  name: string;
  now: Date;
  classes: ClassItem[];
  events: EventItem[];
  completedCount: number;
  timeFormat: TimeFormat;
  onSchedule: () => void;
  onActivities: () => void;
  onAddClass: () => void;
  onOpenClass: ClassAction;
  onOpenEvent: EventAction;
}) {
  const initials = name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const nextClass = classes.find((item) => timeInMinutes(item.end) > now.getHours() * 60 + now.getMinutes());

  return (
    <>
      <View style={s.greeting}>
        <View>
          <Text style={s.h2}>Hey, {name.split(' ')[0]} 👋</Text>
          <Text style={s.sub}>{formatDate(now)}</Text>
        </View>
        <View style={s.avatar}><Text style={s.avatarText}>{initials}</Text></View>
      </View>

      <Pressable style={s.progress} onPress={onSchedule}>
        <View style={s.progressRing}>
          <Text style={s.progressN}>{completedCount}/{classes.length}</Text>
        </View>
        <View>
          <Text style={s.whiteStrong}>One down. You’ve got this.</Text>
          <Text style={s.whiteSmall}>
            {classes.length - completedCount} classes to go · {nextClass ? `Next up at ${formatTime(nextClass.start, timeFormat)}` : 'You’re all done for today'}
          </Text>
        </View>
      </Pressable>

      <View style={s.sectionTitle}>
        <Text style={s.h2}>Today’s classes <Text style={s.sub}>{classes.length}</Text></Text>
        <Button label="＋ Add class" onPress={onAddClass} small />
      </View>
      {classes.length > 0
        ? classes.map((item) => <ClassCard key={item.id} item={item} timeFormat={timeFormat} onPress={() => onOpenClass(item)} />)
        : <Empty text="No classes today. Enjoy the breathing room." />}

      <View style={s.sectionTitle}>
        <Text style={s.h2}>Coming up</Text>
        <Pressable onPress={onActivities}><Text style={s.link}>View all</Text></Pressable>
      </View>
      {events.length > 0
        ? events.slice(0, 2).map((item) => <EventCard key={item.id} item={item} timeFormat={timeFormat} onPress={() => onOpenEvent(item)} />)
        : <Empty text="No upcoming deadlines." />}
    </>
  );
}

export function ScheduleScreenView({
  classes,
  subjects,
  visibleDays,
  weekDayIndices,
  week,
  day,
  daily,
  timeFormat,
  hours,
  startHour,
  endHour,
  onSetDay,
  onSetDaily,
  onMoveWeek,
  onAddClass,
  onExport,
  onOpenClass,
}: {
  classes: ClassItem[];
  subjects: string[];
  visibleDays: VisibleDay[];
  weekDayIndices: number[];
  week: Date;
  day: number;
  daily: boolean;
  timeFormat: TimeFormat;
  hours: number[];
  startHour: number;
  endHour: number;
  onSetDay: (day: number) => void;
  onSetDaily: (daily: boolean) => void;
  onMoveWeek: (amount: number) => void;
  onAddClass: () => void;
  onExport: () => void;
  onOpenClass: ClassAction;
}) {
  const selectedDayClasses = classes
    .filter((item) => item.days.includes(day))
    .sort((a, b) => timeInMinutes(a.start) - timeInMinutes(b.start));
  const totalHours = classes.reduce((total, item) => total + durationInHours(item.start, item.end) * item.days.length, 0);

  return (
    <>
      <Segment options={['Week', 'Day']} value={daily ? 'Day' : 'Week'} onChange={(value) => onSetDaily(value === 'Day')} />
      <View style={s.weekNav}>
        <Pressable onPress={() => onMoveWeek(-1)}><Text style={s.link}>‹</Text></Pressable>
        <View>
          <Text style={s.h3}>
            {formatDate(week, { day: 'numeric', month: 'long' })} – {formatDate(new Date(week.getTime() + 6 * 86400000), { day: 'numeric', month: 'long', year: 'numeric' })}
          </Text>
          <Text style={[s.sub, s.centerText]}>Week {isoWeekNumber(week)} · Fall semester</Text>
        </View>
        <Pressable onPress={() => onMoveWeek(1)}><Text style={s.link}>›</Text></Pressable>
      </View>

      <View style={s.dayRow}>
        {visibleDays.map(({ name, index }) => (
          <Pressable key={name} style={[s.dayPill, day === index && s.dayPillOn]} onPress={() => onSetDay(index)}>
            <Text style={[s.dayLetter, day === index && s.whiteText]}>{weekdayLetters[index]}</Text>
            <Text style={[s.dayNumber, day === index && s.whiteText]}>
              {new Date(week.getTime() + weekDayIndices.indexOf(index) * 86400000).getDate()}
            </Text>
          </Pressable>
        ))}
      </View>

      {daily ? (
        <DailySchedule classes={selectedDayClasses} day={day} timeFormat={timeFormat} onOpenClass={onOpenClass} />
      ) : (
        <WeeklySchedule
          classes={classes}
          visibleDays={visibleDays}
          weekDayIndices={weekDayIndices}
          week={week}
          hours={hours}
          startHour={startHour}
          endHour={endHour}
          onSetDay={onSetDay}
          onOpenClass={onOpenClass}
          timeFormat={timeFormat}
        />
      )}

      <Text style={s.legend}>{classes.reduce((total, item) => total + item.days.length, 0)} classes · {totalHours.toFixed(1)} hours this week</Text>
      <View style={s.legendWrap}>
        {subjects.map((subject) => {
          const item = classes.find((candidate) => candidate.subject === subject);
          return item ? (
            <Text key={subject} style={s.legendItem}><Text style={{ color: item.color }}>● </Text>{subject}</Text>
          ) : null;
        })}
      </View>
      <View style={s.buttonRow}>
        <Button label="＋ Add class" onPress={onAddClass} />
        <Button label="Export" outline onPress={onExport} />
      </View>
    </>
  );
}

function DailySchedule({
  classes,
  day,
  timeFormat,
  onOpenClass,
}: {
  classes: ClassItem[];
  day: number;
  timeFormat: TimeFormat;
  onOpenClass: ClassAction;
}) {
  const scheduledHours = classes.reduce((sum, item) => sum + durationInHours(item.start, item.end), 0);
  return (
    <>
      <View style={s.sectionTitle}>
        <Text style={s.h2}>{weekdays[day]}’s lineup</Text>
        <Text style={s.link}>{scheduledHours.toFixed(1)} hours</Text>
      </View>
      {classes.length > 0
        ? classes.map((item) => <ClassCard key={item.id} item={item} timeFormat={timeFormat} onPress={() => onOpenClass(item)} />)
        : <Empty text="No classes scheduled for this day." />}
    </>
  );
}

function WeeklySchedule({
  classes,
  visibleDays,
  weekDayIndices,
  week,
  hours,
  startHour,
  endHour,
  timeFormat,
  onSetDay,
  onOpenClass,
}: {
  classes: ClassItem[];
  visibleDays: VisibleDay[];
  weekDayIndices: number[];
  week: Date;
  hours: number[];
  startHour: number;
  endHour: number;
  timeFormat: TimeFormat;
  onSetDay: (day: number) => void;
  onOpenClass: ClassAction;
}) {
  return (
    <View style={s.card}>
      <View style={s.gridHead}>
        {visibleDays.map(({ name, index }) => (
          <Text key={name} style={s.gridDay}>
            {weekdayLetters[index]}{'\n'}{new Date(week.getTime() + weekDayIndices.indexOf(index) * 86400000).getDate()}
          </Text>
        ))}
      </View>
      <View style={s.grid}>
        <View style={s.hourLabels}>
          {hours.map((hour) => <Text style={s.hour} key={hour}>{String(hour).padStart(2, '0')}</Text>)}
        </View>
        <View style={[s.gridCols, { height: (endHour - startHour) * 42 }]}>
          {visibleDays.map(({ index }) => (
            <View key={index} style={s.gridCol}>
              {hours.slice(0, -1).map((hour) => <View key={hour} style={s.gridLine} />)}
              {classes.filter((item) => item.days.includes(index)).map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => { onSetDay(index); onOpenClass(item); }}
                  style={[
                    s.block,
                    {
                      top: Math.max(0, ((timeInMinutes(item.start) - startHour * 60) / 60) * 42),
                      height: Math.max(28, durationInHours(item.start, item.end) * 42),
                      backgroundColor: `${item.color}20`,
                      borderLeftColor: item.color,
                    },
                  ]}>
                  <Text numberOfLines={1} style={[s.blockText, { color: item.color }]}>
                    {item.subject.split(' ').map((word) => word[0]).join('')}
                  </Text>
                  <Text style={[s.blockTiny, { color: item.color }]}>{formatTime(item.start, timeFormat)}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

export function ActivitiesScreenView({
  month,
  week,
  day,
  weekDayIndices,
  visibleDays,
  byDate,
  filter,
  events,
  timeFormat,
  onMoveMonth,
  onSetDay,
  onSetByDate,
  onSetFilter,
  onAddEvent,
  onOpenEvent,
}: {
  month: Date;
  week: Date;
  day: number;
  weekDayIndices: number[];
  visibleDays: VisibleDay[];
  byDate: boolean;
  filter: string;
  events: EventItem[];
  timeFormat: TimeFormat;
  onMoveMonth: (amount: number) => void;
  onSetDay: (day: number) => void;
  onSetByDate: (value: boolean) => void;
  onSetFilter: (value: string) => void;
  onAddEvent: () => void;
  onOpenEvent: EventAction;
}) {
  const selectedDate = new Date(week.getTime() + weekDayIndices.indexOf(day) * 86400000);
  const visibleEvents = events
    .filter((event) => filter === 'All types' || (
      filter === 'Exams'
        ? event.type === 'Examination'
        : filter === 'Tasks'
          ? ['Assignment', 'Quiz', 'Project Deadline'].includes(event.type)
          : event.type === 'School Event'
    ))
    .filter((event) => !byDate || event.date === dateKey(selectedDate));

  return (
    <>
      <View style={s.weekNav}>
        <Pressable onPress={() => onMoveMonth(-1)}><Text style={s.link}>‹</Text></Pressable>
        <Text style={s.h2}>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>
        <Pressable onPress={() => onMoveMonth(1)}><Text style={s.link}>›</Text></Pressable>
      </View>
      <View style={s.dayRow}>
        {visibleDays.map(({ name, index }) => (
          <Pressable key={name} style={[s.dayPill, day === index && s.dayPillOn]} onPress={() => onSetDay(index)}>
            <Text style={[s.dayLetter, day === index && s.whiteText]}>{weekdayLetters[index]}</Text>
            <Text style={[s.dayNumber, day === index && s.whiteText]}>
              {new Date(week.getTime() + weekDayIndices.indexOf(index) * 86400000).getDate()}
            </Text>
          </Pressable>
        ))}
      </View>
      <Segment options={['Upcoming', 'By date']} value={byDate ? 'By date' : 'Upcoming'} onChange={(value) => onSetByDate(value === 'By date')} />
      <View style={s.chips}>
        {['All types', 'Exams', 'Tasks', 'Events'].map((option) => (
          <Pressable key={option} onPress={() => onSetFilter(option)} style={[s.chip, filter === option && s.chipOn]}>
            <Text style={[s.chipText, filter === option && s.link]}>{option}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.h2}>
        {byDate ? `Activities · ${formatDate(selectedDate, { day: 'numeric', month: 'long' })}` : 'Next on your calendar'}
      </Text>
      {visibleEvents.length > 0
        ? visibleEvents.map((event) => <EventCard key={event.id} item={event} timeFormat={timeFormat} onPress={() => onOpenEvent(event)} />)
        : <Empty text={byDate ? 'No activities on this date.' : 'No upcoming activities in this filter.'} />}
      <Button label="＋ Add event" onPress={onAddEvent} />
    </>
  );
}

export function StatisticsScreenView({
  classes,
  subjects,
  week,
  onMoveWeek,
}: {
  classes: ClassItem[];
  subjects: string[];
  week: Date;
  onMoveWeek: (amount: number) => void;
}) {
  const classCount = classes.reduce((total, item) => total + item.days.length, 0);
  const totalHours = classes.reduce((total, item) => total + durationInHours(item.start, item.end) * item.days.length, 0);
  const studyDays = new Set(classes.flatMap((item) => item.days)).size;
  const hoursPerDay = weekdays.map((_, index) =>
    classes.filter((item) => item.days.includes(index)).reduce((total, item) => total + durationInHours(item.start, item.end), 0),
  );
  const maxHours = Math.max(1, ...hoursPerDay);
  const hoursPerSubject = subjects.map((subject) => ({
    subject,
    item: classes.find((candidate) => candidate.subject === subject)!,
    hours: classes.filter((candidate) => candidate.subject === subject)
      .reduce((total, candidate) => total + durationInHours(candidate.start, candidate.end) * candidate.days.length, 0),
  }));
  const maxSubjectHours = Math.max(1, ...hoursPerSubject.map(({ hours }) => hours));

  return (
    <>
      <View style={s.weekNav}>
        <Pressable onPress={() => onMoveWeek(-1)}><Text style={s.link}>‹</Text></Pressable>
        <Text style={s.h3}>
          {formatDate(week, { day: 'numeric', month: 'long' })} – {formatDate(new Date(week.getTime() + 6 * 86400000), { day: 'numeric', month: 'long', year: 'numeric' })}
        </Text>
        <Pressable onPress={() => onMoveWeek(1)}><Text style={s.link}>›</Text></Pressable>
      </View>
      <View style={s.statsGrid}>
        {[
          [classCount, 'classes', '▦'],
          [subjects.length, 'subjects', '◫'],
          [totalHours.toFixed(0), 'hours', '◷'],
          [studyDays, 'study days', '☼'],
        ].map(([value, label, icon]) => (
          <View key={String(label)} style={s.statCard}>
            <Text style={s.statIcon}>{icon}</Text>
            <Text style={s.statNum}>{value}</Text>
            <Text style={s.sub}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <View style={s.sectionTitle}>
          <Text style={s.h2}>Scheduled hours</Text>
          <Text style={s.sub}>This week</Text>
        </View>
        <View style={s.chart}>
          {weekdays.map((name, index) => {
            const hours = hoursPerDay[index];
            return (
              <View style={s.barWrap} key={name}>
                <Text style={s.barLabel}>{hours ? `${hours}h` : '0h'}</Text>
                <View style={[s.bar, { height: Math.max(3, 100 * hours / maxHours), backgroundColor: hours === maxHours && hours ? C.blue : '#AFC0FF' }]} />
                <Text style={s.sub}>{weekdayLetters[index]}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <Text style={s.h2}>Time by subject</Text>
      {hoursPerSubject.map(({ subject, item, hours }) => (
        <View key={subject} style={s.subjectRow}>
          <Text style={[s.subjectDot, { color: item.color }]}>●</Text>
          <Text style={s.subjectName}>{subject}</Text>
          <View style={s.track}>
            <View style={[s.fill, { width: `${Math.min(100, hours / maxSubjectHours * 100)}%`, backgroundColor: item.color }]} />
          </View>
          <Text style={s.sub}>{hours}h</Text>
        </View>
      ))}
    </>
  );
}

export function SettingsScreenView({
  displayName,
  semester,
  theme,
  timeFormat,
  weekStartsOn,
  showWeekends,
  onChangeName,
  onChangeSemester,
  onChangeTheme,
  onToggleTimeFormat,
  onToggleWeekStartsOn,
  onToggleWeekends,
  onExport,
  onClearData,
}: {
  displayName: string;
  semester: string;
  theme: string;
  timeFormat: TimeFormat;
  weekStartsOn: 'Monday' | 'Sunday';
  showWeekends: boolean;
  onChangeName: (value: string) => void;
  onChangeSemester: (value: string) => void;
  onChangeTheme: (value: string) => void;
  onToggleTimeFormat: () => void;
  onToggleWeekStartsOn: () => void;
  onToggleWeekends: (value: boolean) => void;
  onExport: () => void;
  onClearData: () => void;
}) {
  const initials = displayName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  return (
    <>
      <View style={s.profile}>
        <View style={s.avatar}><Text style={s.avatarText}>{initials}</Text></View>
        <View style={{ flex: 1 }}>
          <TextInput value={displayName} onChangeText={onChangeName} style={s.profileInput} placeholder="Your name" />
          <TextInput value={semester} onChangeText={onChangeSemester} style={s.profileSubInput} placeholder="Semester · Year" />
        </View>
      </View>

      <Text style={s.h2}>Appearance</Text>
      <View style={s.card}>
        <Text style={s.sub}>Theme preference</Text>
        <Segment options={['Light', 'Dark', 'System']} value={theme} onChange={onChangeTheme} />
      </View>

      <Text style={s.h2}>Timetable</Text>
      <View style={s.card}>
        <Pressable style={s.settingRow} onPress={onToggleWeekStartsOn}>
          <Text style={s.body}>Week starts on</Text><Text style={s.sub}>{weekStartsOn} ›</Text>
        </Pressable>
        <Pressable style={s.settingRow} onPress={onToggleTimeFormat}>
          <Text style={s.body}>Time format</Text><Text style={s.sub}>{timeFormat} ›</Text>
        </Pressable>
        <View style={s.settingRow}>
          <Text style={s.body}>Show weekends</Text>
          <Switch value={showWeekends} onValueChange={onToggleWeekends} trackColor={{ true: C.blue }} />
        </View>
      </View>

      <Text style={s.h2}>Your data</Text>
      <View style={s.card}>
        <Pressable style={s.settingRow} onPress={onExport}>
          <Text style={s.body}>Export timetable</Text><Text style={s.sub}>Image / PDF ›</Text>
        </Pressable>
        <Pressable style={s.settingRow} onPress={onClearData}>
          <Text style={{ color: C.red }}>♲ Clear all data</Text><Text style={s.sub}>›</Text>
        </Pressable>
      </View>
      <Text style={s.foot}>
          Your classes and events are saved on this device. When connected, they are also saved to your configured server.
        {'\n\n'}ClassMate · Class Schedule Organizer{'\n'}Version 1.0
      </Text>
    </>
  );
}
