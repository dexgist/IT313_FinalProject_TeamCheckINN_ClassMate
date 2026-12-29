import React from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { C, weekdays } from '@/constants/classmate';
import type { ClassItem, EventItem } from '@/types/classmate';
import { formatDate, formatTime, getEventStatus } from '@/utils/classmate';
import { Button, ClassCard, DetailRow, Empty } from '../components';
import { s } from '../styles';

type TimeFormat = '24-hour' | '12-hour';

export function ClassDetailsScreen({
  item,
  day,
  date,
  timeFormat,
  onEdit,
  onDelete,
}: {
  item: ClassItem;
  day: number;
  date: Date;
  timeFormat: TimeFormat;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const detailRows = [
    ['Class time', `${formatTime(item.start, timeFormat)} – ${formatTime(item.end, timeFormat)}`],
    ['Instructor', item.instructor],
    ['Classroom', item.room],
    ['Weekly schedule', item.days.map((index) => weekdays[index]).join(' & ')],
    ['Class alarm', item.reminderEnabled ? 'On' : 'Off'],
  ];

  return (
    <>
      <View style={[s.heroCard, { backgroundColor: C.lilac }]}>
        <Text style={s.h2}>{item.subject}</Text>
        <Text style={{ color: item.color }}>
          {weekdays[day]}, {formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' })}
        </Text>
      </View>
      <View style={s.card}>
        {detailRows.map(([label, value]) => <DetailRow key={label} label={label} value={value} />)}
      </View>
      <View style={s.card}>
        <Text style={s.h3}>Class notes</Text>
        <Text style={s.sub}>{item.notes || 'No notes added.'}</Text>
      </View>
      <View style={s.buttonRow}>
        <Button label="Delete" danger onPress={onDelete} />
        <Button label="✎ Edit class" onPress={onEdit} />
      </View>
    </>
  );
}

export function EventDetailsScreen({
  item,
  timeFormat,
  onEdit,
  onDelete,
  onToggleComplete,
}: {
  item: EventItem;
  timeFormat: TimeFormat;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: (value: boolean) => void;
}) {
  return (
    <>
      <View style={[s.heroCard, { backgroundColor: C.lilac }]}>
        <Text style={s.link}>{getEventStatus(item).toUpperCase()}</Text>
        <Text style={s.eventType}>{item.type.toUpperCase()}</Text>
        <Text style={s.h2}>{item.title}</Text>
        <Text style={s.sub}>{item.subject || 'No subject linked'}</Text>
      </View>
      <View style={s.card}>
        <DetailRow label="Due date" value={formatDate(new Date(`${item.date}T12:00:00`))} />
        <DetailRow label="Deadline" value={`${formatTime(item.time, timeFormat)} · Local time`} />
        <DetailRow label="Submit via" value={item.location || 'Not specified'} />
      </View>
      <View style={s.card}>
        <Text style={s.h3}>What to prepare</Text>
        <Text style={s.sub}>{item.notes || 'No notes added.'}</Text>
      </View>
      <View style={s.settingRow}>
        <Text style={s.body}>Mark completed</Text>
        <Switch value={item.done} onValueChange={onToggleComplete} />
      </View>
      <View style={s.buttonRow}>
        <Button label="Delete" danger onPress={onDelete} />
        <Button label="✎ Edit event" onPress={onEdit} />
      </View>
    </>
  );
}

export function ClassSearchScreen({
  query,
  subject,
  instructor,
  room,
  day,
  subjects,
  instructors,
  rooms,
  results,
  timeFormat,
  onQueryChange,
  onSubjectChange,
  onInstructorChange,
  onRoomChange,
  onDayChange,
  onReset,
  onOpenClass,
}: {
  query: string;
  subject: string;
  instructor: string;
  room: string;
  day: string;
  subjects: string[];
  instructors: string[];
  rooms: string[];
  results: ClassItem[];
  timeFormat: TimeFormat;
  onQueryChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onInstructorChange: (value: string) => void;
  onRoomChange: (value: string) => void;
  onDayChange: (value: string) => void;
  onReset: () => void;
  onOpenClass: (item: ClassItem) => void;
}) {
  return (
    <>
      <TextInput
        value={query}
        onChangeText={onQueryChange}
        placeholder="⌕  Subject, instructor, classroom"
        style={s.input}
      />
      <Text style={s.sub}>Search subjects, instructors or classrooms. Narrow your results with filters below.</Text>
      <View style={s.sectionTitle}>
        <Text style={s.h2}>Filters</Text>
        <Pressable onPress={onReset}><Text style={s.link}>Reset all</Text></Pressable>
      </View>
      <FilterGroup label="Subject" values={['All subjects', ...subjects]} selected={subject} onSelect={onSubjectChange} />
      <FilterGroup label="Instructor" values={['All instructors', ...instructors]} selected={instructor} onSelect={onInstructorChange} />
      <FilterGroup label="Classroom" values={['All rooms', ...rooms]} selected={room} onSelect={onRoomChange} />
      <FilterGroup label="Day" values={['Any day', ...weekdays]} selected={day} onSelect={onDayChange} />
      <Text style={s.h2}>{results.length} matching {results.length === 1 ? 'class' : 'classes'}</Text>
      {results.length > 0
        ? results.map((item) => <ClassCard key={item.id} item={item} timeFormat={timeFormat} onPress={() => onOpenClass(item)} />)
        : <Empty text="No classes match these filters." />}
    </>
  );
}

function FilterGroup({
  label,
  values,
  selected,
  onSelect,
}: {
  label: string;
  values: string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <>
      <Text style={s.label}>{label}</Text>
      <View style={s.chips}>
        {values.map((value) => (
          <Pressable key={value} onPress={() => onSelect(value)} style={[s.chip, selected === value && s.chipOn]}>
            <Text style={[s.chipText, selected === value && s.link]}>{value}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}
