import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Page } from '@/types/classmate';
import { Button } from './components';
import { s } from './styles';

const tabTitles: Partial<Record<Page, string>> = {
  Home: 'ClassMate',
  Schedule: 'Schedule',
  'Exams & activities': 'Exams & activities',
  Statistics: 'Statistics',
  Settings: 'Settings',
};

const tabSubtitles: Partial<Record<Page, string>> = {
  Home: 'Your campus day, organized.',
  Schedule: 'A little structure. A lot more clarity.',
  'Exams & activities': 'Small steps. No missed deadlines.',
  Statistics: 'See where your time goes.',
  Settings: 'Make ClassMate feel like you.',
};

const tabPages: Page[] = ['Home', 'Schedule', 'Exams & activities', 'Statistics', 'Settings'];
const tabIcons = ['⌂', '▦', '▤', '⌁', '⚙'];

export function TabHeader({
  page,
  onSearch,
  onNotifications,
}: {
  page: Page;
  onSearch: () => void;
  onNotifications: () => void;
}) {
  const isSchedule = page === 'Schedule';
  return (
    <View style={s.header}>
      <View>
        <Text style={s.brand}>{tabTitles[page]}</Text>
        <Text style={s.sub}>{tabSubtitles[page]}</Text>
      </View>
      <Pressable style={s.iconButton} onPress={isSchedule ? onSearch : onNotifications}>
        <Text style={s.icon}>{isSchedule ? '⌕' : '♧'}</Text>
      </Pressable>
    </View>
  );
}

export function SubHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle: string;
  onBack: () => void;
}) {
  return (
    <View style={s.subHeader}>
      <Pressable onPress={onBack}><Text style={s.back}>‹</Text></Pressable>
      <View>
        <Text style={s.h1}>{title}</Text>
        <Text style={s.sub}>{subtitle}</Text>
      </View>
    </View>
  );
}

export function BottomNavigation({
  activePage,
  onSelect,
}: {
  activePage: Page;
  onSelect: (page: Page) => void;
}) {
  return (
    <View style={s.tabs}>
      {tabPages.map((page, index) => (
        <Pressable key={page} onPress={() => onSelect(page)} style={s.tab}>
          <Text style={[s.tabIcon, activePage === page && s.tabActive]}>{tabIcons[index]}</Text>
          <Text style={[s.tabText, activePage === page && s.tabActive]}>
            {page === 'Exams & activities' ? 'Exams &\nactivities' : page}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ClearDataDialog({
  classCount,
  eventCount,
  onKeep,
  onClear,
}: {
  classCount: number;
  eventCount: number;
  onKeep: () => void;
  onClear: () => void;
}) {
  return (
    <View style={s.overlay}>
      <View style={s.modal}>
        <Text style={s.modalIcon}>♲</Text>
        <Text style={s.h2}>Clear all data?</Text>
        <Text style={s.sub}>
            This removes all {classCount} classes and {eventCount} events and resets your timetable preferences. Connected servers will also receive the empty timetable.
        </Text>
          <Text style={s.warning}>⚠ This can’t be undone.</Text>
        <Button label="Keep my data" outline onPress={onKeep} />
        <Button label="Clear all data" danger onPress={onClear} />
      </View>
    </View>
  );
}
