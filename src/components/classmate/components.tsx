import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { C, weekdays, weekdayLetters } from '@/constants/classmate';
import type { ClassItem, EventItem } from '@/types/classmate';
import { durationInHours, formatTime, getEventStatus, timeInMinutes, weekdayIndex } from '@/utils/classmate';
import { s } from './styles';

type TimeFormat = '24-hour' | '12-hour';

export function Button({
  label,
  onPress,
  outline = false,
  danger = false,
  small = false,
}: {
  label: string;
  onPress: () => void;
  outline?: boolean;
  danger?: boolean;
  small?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.button, outline && s.buttonOutline, danger && s.buttonDanger, small && s.buttonSmall]}>
      <Text style={[s.buttonText, outline && s.link, danger && { color: C.red }, small && { fontSize: 12 }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Segment({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={s.segment}>
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onChange(option)}
          style={[s.segmentItem, value === option && s.segmentOn]}>
          <Text style={[s.segmentText, value === option && s.link]}>{option}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ClassCard({
  item,
  onPress,
  timeFormat,
}: {
  item: ClassItem;
  onPress: () => void;
  timeFormat: TimeFormat;
}) {
  const now = new Date();
  const today = weekdayIndex(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const status = item.days.includes(today)
    ? timeInMinutes(item.end) <= nowMinutes
      ? 'Completed'
      : timeInMinutes(item.start) <= nowMinutes
        ? 'In progress'
        : 'Up next'
    : 'Weekly';

  return (
    <Pressable style={s.classCard} onPress={onPress}>
      <View style={[s.accent, { backgroundColor: item.color }]} />
      <View style={s.classBody}>
        <View style={s.rowBetween}>
          <Text style={s.h3}>{item.subject}</Text>
          <Text style={[s.badge, { color: item.color, backgroundColor: `${item.color}18` }]}>
            {status}
          </Text>
        </View>
        <Text style={s.sub}>{item.instructor}</Text>
        <Text style={s.timeLine}>
          ◷ {formatTime(item.start, timeFormat)} – {formatTime(item.end, timeFormat)} · {item.room}
        </Text>
      </View>
    </Pressable>
  );
}

export function EventCard({
  item,
  onPress,
  timeFormat,
}: {
  item: EventItem;
  onPress: () => void;
  timeFormat: TimeFormat;
}) {
  const date = new Date(`${item.date}T12:00:00`);
  return (
    <Pressable style={s.eventCard} onPress={onPress}>
      <View style={s.dateBadge}>
        <Text style={s.dateN}>{date.getDate()}</Text>
        <Text style={s.dateM}>{date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.eventType}>
          {item.type.toUpperCase()} · {getEventStatus(item).toUpperCase()}
        </Text>
        <Text style={s.h3}>{item.title}</Text>
        <Text style={s.sub}>
          {item.subject || item.location || 'No subject'} · {formatTime(item.time, timeFormat)}
        </Text>
      </View>
      <Text style={s.sub}>›</Text>
    </Pressable>
  );
}

export function MiniWeekPreview({
  classes,
  startHour,
  endHour,
  timeFormat,
}: {
  classes: ClassItem[];
  startHour: number;
  endHour: number;
  timeFormat: TimeFormat;
}) {
  const hours = Array.from({ length: endHour - startHour }, (_, index) => index);
  return (
    <View style={s.miniGrid}>
      <View style={s.miniHeader}>
        {weekdays.map((name, index) => (
          <Text key={name} style={s.miniDay}>{weekdayLetters[index]}</Text>
        ))}
      </View>
      <View style={s.miniColumns}>
        {weekdays.map((name, index) => (
          <View key={name} style={[s.miniColumn, { height: hours.length * 32 }]}>
            {hours.map((hour) => <View key={hour} style={s.miniLine} />)}
            {classes.filter((item) => item.days.includes(index)).map((item) => (
              <View
                key={item.id}
                style={[
                  s.miniBlock,
                  {
                    top: Math.max(0, ((timeInMinutes(item.start) - startHour * 60) / 60) * 32),
                    height: Math.max(22, durationInHours(item.start, item.end) * 32),
                    backgroundColor: `${item.color}20`,
                    borderLeftColor: item.color,
                  },
                ]}>
                <Text numberOfLines={1} style={[s.miniBlockLabel, { color: item.color }]}>
                  {item.subject}
                </Text>
                <Text style={[s.miniBlockTime, { color: item.color }]}>
                  {formatTime(item.start, timeFormat)}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

export function Empty({ text }: { text: string }) {
  return <View style={s.empty}><Text style={s.sub}>{text}</Text></View>;
}

export function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.detailRow}>
      <Text style={s.sub}>{label}</Text>
      <Text style={s.body}>{value}</Text>
    </View>
  );
}

export function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.settingRow}>
      <Text style={s.body}>{label}</Text>
      <Text style={s.sub}>{value} ›</Text>
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <View>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={label}
        placeholderTextColor={C.muted}
        multiline={multiline}
        style={[s.input, multiline && { height: 88, textAlignVertical: 'top' }]}
      />
    </View>
  );
}
