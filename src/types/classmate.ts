export type ClassItem = {
  id: string;
  subject: string;
  instructor: string;
  room: string;
  days: number[];
  start: string;
  end: string;
  color: string;
  notes: string;
  reminderEnabled: boolean;
  notificationIds?: string[];
};

export type EventItem = {
  id: string;
  title: string;
  type: string;
  subject: string;
  date: string;
  time: string;
  location: string;
  notes: string;
  done: boolean;
};

export type Page =
  | 'Home'
  | 'Schedule'
  | 'Exams & activities'
  | 'Statistics'
  | 'Settings'
  | 'Add class'
  | 'Edit class'
  | 'Class details'
  | 'Find a class'
  | 'Add an event'
  | 'Edit event'
  | 'Event details'
  | 'Export timetable';
