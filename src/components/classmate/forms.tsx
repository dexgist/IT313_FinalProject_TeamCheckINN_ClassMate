import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import React, { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, Switch, Text, View } from 'react-native';
import { C, subjectColors, weekdays, weekdayLetters } from '@/constants/classmate';
import type { ClassItem, EventItem } from '@/types/classmate';
import {
  createId,
  dateKey,
  formatDate,
  formatMinutes,
  formatTime,
  timeInMinutes,
} from '@/utils/classmate';
import { Button, Field } from './components';
import { s } from './styles';
import { findClassConflicts } from '@/utils/schedule-conflicts';

type TimeFormat = '24-hour' | '12-hour';

export function ClassForm({
  initial,
  allClasses,
  onSave,
  onCancel,
  timeFormat,
}: {
  initial?: ClassItem;
  allClasses: ClassItem[];
  onSave: (item: ClassItem) => void;
  onCancel: () => void;
  timeFormat: TimeFormat;
}) {
  const [subject, setSubject] = useState(initial?.subject ?? '');
  const [instructor, setInstructor] = useState(initial?.instructor ?? '');
  const [room, setRoom] = useState(initial?.room ?? '');
  const [days, setDays] = useState<number[]>(initial?.days ?? []);
  const [start, setStart] = useState(initial?.start ?? '09:00');
  const [end, setEnd] = useState(initial?.end ?? '10:00');
  const [color, setColor] = useState(initial?.color ?? subjectColors[0]);
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [reminderEnabled, setReminderEnabled] = useState(initial?.reminderEnabled ?? true);
  const [activePicker, setActivePicker] = useState<'start' | 'end' | null>(null);
  const [pickerValue, setPickerValue] = useState(new Date());

  const conflicts = useMemo(
    () => findClassConflicts(allClasses, { days, start, end }, initial?.id),
    [allClasses, days, end, initial?.id, start],
  );

  const conflictSummary = conflicts.map((item) => {
    const overlapDays = days.filter((day) => item.days.includes(day)).map((day) => weekdays[day]);
    const startMinute = Math.max(timeInMinutes(start), timeInMinutes(item.start));
    const endMinute = Math.min(timeInMinutes(end), timeInMinutes(item.end));
    return `${item.subject} · ${overlapDays.join(' & ')} ${formatMinutes(startMinute)}–${formatMinutes(endMinute)}`;
  }).join('\n');

  function openTimePicker(field: 'start' | 'end') {
    setActivePicker(field);
    const [hours, minutes] = (field === 'start' ? start : end).split(':').map(Number);
    const value = new Date();
    value.setHours(hours, minutes, 0, 0);
    setPickerValue(value);
  }

  function updateTimePicker(_event: DateTimePickerEvent, value?: Date) {
    if (Platform.OS === 'android') setActivePicker(null);
    if (!value) return;

    setPickerValue(value);
    const time = `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
    if (activePicker === 'start') setStart(time);
    if (activePicker === 'end') setEnd(time);
  }

  function save() {
    if (!subject.trim() || !instructor.trim() || !room.trim() || days.length === 0) {
      Alert.alert('Complete the form', 'Enter a subject, instructor, classroom and at least one day.');
      return;
    }
    if (timeInMinutes(end) <= timeInMinutes(start)) {
      Alert.alert('Check class time', 'End time must be later than start time.');
      return;
    }
    if (conflicts.length > 0) {
      Alert.alert('Schedule conflict', `${conflictSummary}\nChoose another time or day.`);
      return;
    }

    onSave({
      id: initial?.id ?? createId(),
      subject: subject.trim(),
      instructor: instructor.trim(),
      room: room.trim(),
      days,
      start,
      end,
      color,
      notes,
      reminderEnabled,
      notificationIds: initial?.notificationIds ?? [],
    });
  }

  return (
    <>
      <Field label="Subject name" value={subject} onChangeText={setSubject} />
      <Field label="Instructor" value={instructor} onChangeText={setInstructor} />
      <Field label="Classroom" value={room} onChangeText={setRoom} />

      <Text style={s.label}>Days · repeats every week</Text>
      <View style={s.dayRow}>
        {weekdays.map((name, index) => (
          <Pressable
            key={name}
            style={[s.dayPick, days.includes(index) && s.dayPillOn]}
            onPress={() => setDays((current) =>
              current.includes(index)
                ? current.filter((day) => day !== index)
                : [...current, index],
            )}>
            <Text style={[s.dayLetter, days.includes(index) && s.whiteText]}>
              {weekdayLetters[index]}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={s.fieldRow}>
        <TimeField label="Start time" value={start} timeFormat={timeFormat} onPress={() => openTimePicker('start')} />
        <TimeField label="End time" value={end} timeFormat={timeFormat} onPress={() => openTimePicker('end')} />
      </View>

      <View style={s.settingRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.body}>Class alarm</Text>
          <Text style={s.sub}>Notify me when class starts each week</Text>
        </View>
        <Switch
          accessibilityLabel="Class alarm"
          value={reminderEnabled}
          onValueChange={setReminderEnabled}
        />
      </View>

      {activePicker && (
        <>
          <DateTimePicker
            value={pickerValue}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={updateTimePicker}
          />
          {Platform.OS === 'ios' && (
            <Button label="Done" outline onPress={() => setActivePicker(null)} />
          )}
        </>
      )}

      <Text style={s.label}>Subject color</Text>
      <View style={s.colorRow}>
        {subjectColors.map((subjectColor) => (
          <Pressable
            key={subjectColor}
            onPress={() => setColor(subjectColor)}
            style={[s.colorDot, { backgroundColor: subjectColor }]}>
            <Text style={s.whiteText}>{color === subjectColor ? '✓' : ''}</Text>
          </Pressable>
        ))}
      </View>

      <Field label="Notes · optional" value={notes} onChangeText={setNotes} multiline />
      <View style={[s.notice, conflicts.length > 0 ? s.noticeError : s.noticeOk]}>
        <Text style={{ color: conflicts.length > 0 ? C.red : C.green }}>
          {conflicts.length > 0
            ? `⚠ Schedule overlap detected\n${conflictSummary}`
            : `✓ No conflicts · ${days.map((day) => weekdays[day]).join(', ')} ${formatTime(start, timeFormat)}–${formatTime(end, timeFormat)}`}
        </Text>
      </View>

      <Button label={initial ? 'Save changes' : '✓ Save class'} onPress={save} />
      <Pressable onPress={onCancel}>
        <Text style={[s.sub, s.centerText, { margin: 12 }]}>Saved on this device and synced when connected.</Text>
      </Pressable>
    </>
  );
}

function TimeField({
  label,
  value,
  timeFormat,
  onPress,
}: {
  label: string;
  value: string;
  timeFormat: TimeFormat;
  onPress: () => void;
}) {
  return (
    <Pressable style={{ flex: 1 }} onPress={onPress}>
      <Text style={s.label}>{label}</Text>
      <View style={[s.input, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
        <Text style={s.body}>{formatTime(value, timeFormat)}</Text>
        <Text style={s.sub}>◷</Text>
      </View>
    </Pressable>
  );
}

export function EventForm({
  initial,
  subjects,
  onSave,
  onCancel,
}: {
  initial?: EventItem;
  subjects: string[];
  onSave: (item: EventItem) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [type, setType] = useState(initial?.type ?? 'Assignment');
  const [subject, setSubject] = useState(initial?.subject ?? '');
  const [date, setDate] = useState(initial?.date ?? dateKey(new Date()));
  const [time, setTime] = useState(initial?.time ?? '23:59');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [activePicker, setActivePicker] = useState<'date' | 'time' | null>(null);
  const [pickerValue, setPickerValue] = useState(new Date(`${date}T${time}:00`));

  function openPicker(mode: 'date' | 'time') {
    setActivePicker(mode);
    setPickerValue(new Date(`${date}T${time}:00`));
  }

  function updatePicker(_event: DateTimePickerEvent, value?: Date) {
    if (Platform.OS === 'android') setActivePicker(null);
    if (!value) return;

    setPickerValue(value);
    if (activePicker === 'date') setDate(dateKey(value));
    if (activePicker === 'time') {
      setTime(`${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`);
    }
  }

  function save() {
    if (!title.trim()) {
      Alert.alert('Add a title', 'Enter an event title to continue.');
      return;
    }
    onSave({
      id: initial?.id ?? createId(),
      title: title.trim(),
      type,
      subject,
      date,
      time,
      location,
      notes,
      done: initial?.done ?? false,
    });
  }

  return (
    <>
      <Field label="Event title" value={title} onChangeText={setTitle} />
      <Text style={s.label}>Event type</Text>
      <View style={s.chips}>
        {['Quiz', 'Assignment', 'Project Deadline', 'Examination', 'School Event', 'Other'].map((option) => (
          <FilterChip key={option} label={option} selected={type === option} onPress={() => setType(option)} />
        ))}
      </View>

      <Text style={s.label}>Related subject · optional</Text>
      <View style={s.chips}>
        {['', ...subjects].map((option) => (
          <FilterChip
            key={option || 'none'}
            label={option || 'None'}
            selected={subject === option}
            onPress={() => setSubject(option)}
          />
        ))}
      </View>

      <Pressable onPress={() => openPicker('date')}>
        <Text style={s.label}>Date</Text>
        <View style={[s.input, s.inlineInput]}>
          <Text style={s.body}>{formatDate(new Date(`${date}T12:00:00`))}</Text>
          <Text style={s.sub}>▦</Text>
        </View>
      </Pressable>
      <Pressable onPress={() => openPicker('time')}>
        <Text style={s.label}>Due time</Text>
        <View style={[s.input, s.inlineInput]}>
          <Text style={s.body}>{time}</Text>
          <Text style={s.sub}>◷</Text>
        </View>
      </Pressable>

      {activePicker && (
        <>
          <DateTimePicker
            value={pickerValue}
            mode={activePicker}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={updatePicker}
          />
          {Platform.OS === 'ios' && (
            <Button label="Done" outline onPress={() => setActivePicker(null)} />
          )}
        </>
      )}

      <Field label="Location or link · optional" value={location} onChangeText={setLocation} />
      <Field label="Notes · optional" value={notes} onChangeText={setNotes} multiline />
      <Button label={initial ? '✓ Save changes' : '✓ Save event'} onPress={save} />
      <Pressable onPress={onCancel}>
        <Text style={[s.sub, s.centerText, { margin: 12 }]}>Saved on this device and synced when connected.</Text>
      </Pressable>
    </>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[s.chip, selected && s.chipOn]}>
      <Text style={[s.chipText, selected && s.link]}>{label}</Text>
    </Pressable>
  );
}
