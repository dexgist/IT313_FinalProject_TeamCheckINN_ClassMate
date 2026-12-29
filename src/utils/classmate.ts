import { colors } from '@/constants/classmate';
import type { ClassItem, EventItem } from '@/types/classmate';
import { timeInMinutes } from './schedule-conflicts';
export { timeInMinutes } from './schedule-conflicts';

export const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const weekdayIndex = (date = new Date()) => (date.getDay() + 6) % 7;

export function startOfWeek(date: Date, startsOn: 'Monday' | 'Sunday') {
  const firstDay = new Date(date);
  firstDay.setHours(0, 0, 0, 0);
  const offset = startsOn === 'Sunday' ? firstDay.getDay() : weekdayIndex(firstDay);
  firstDay.setDate(firstDay.getDate() - offset);
  return firstDay;
}

export const formatMinutes = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export function formatDate(
  date: Date,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  },
) {
  return date.toLocaleDateString('en-GB', options);
}

export const durationInHours = (start: string, end: string) =>
  Math.max(0, (timeInMinutes(end) - timeInMinutes(start)) / 60);

export function formatTime(time: string, format: '24-hour' | '12-hour') {
  if (format === '24-hour') return time;
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

export const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function isoWeekNumber(date: Date) {
  const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
  return Math.ceil(((day.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getEventStatus(event: EventItem) {
  if (event.done) return 'Completed';
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(`${event.date}T00:00:00`);
  const daysRemaining = Math.round((dueDate.getTime() - today.getTime()) / 86400000);
  const dueTimePassed = timeInMinutes(event.time) < now.getHours() * 60 + now.getMinutes();

  if (daysRemaining < 0 || (daysRemaining === 0 && dueTimePassed)) return 'Overdue';
  if (daysRemaining === 0) return 'Due today';
  if (daysRemaining === 1) return 'Due tomorrow';
  return `Due in ${daysRemaining} days`;
}

export const sampleClasses: ClassItem[] = [
  { id: 'c1', subject: 'Information Assurance Security', instructor: 'Norvilynn M. Malingin', room: '107', days: [1], start: '19:00', end: '22:00', color: colors.blue, notes: 'IT311 • IT 3A', reminderEnabled: false },
  { id: 'c2', subject: 'Information Assurance Security', instructor: 'Norvilynn M. Malingin', room: '', days: [4], start: '10:00', end: '12:00', color: colors.blue, notes: 'IT311 • IT 3A', reminderEnabled: false },
  { id: 'c3', subject: 'Networking 2', instructor: 'Mary Chris Tas', room: '105', days: [0], start: '10:00', end: '13:00', color: colors.green, notes: 'IT312 • IT 3A', reminderEnabled: false },
  { id: 'c4', subject: 'Networking 2', instructor: 'Mary Chris Tas', room: '', days: [2], start: '15:00', end: '17:00', color: colors.green, notes: 'IT312 • IT 3A', reminderEnabled: false },
  { id: 'c5', subject: 'Mobile Programming', instructor: 'Jomar C. Llevado', room: '105', days: [4], start: '07:00', end: '10:00', color: colors.purple, notes: 'IT313 • IT 3A', reminderEnabled: false },
  { id: 'c6', subject: 'Mobile Programming', instructor: 'Jomar C. Llevado', room: '', days: [2], start: '10:00', end: '12:00', color: colors.purple, notes: 'IT313 • IT 3A', reminderEnabled: false },
  { id: 'c7', subject: 'Software Engineering', instructor: 'Trisha Posadas', room: '204', days: [1], start: '13:00', end: '15:00', color: colors.orange, notes: 'IT314 • IT 3A', reminderEnabled: false },
  { id: 'c8', subject: 'Software Engineering', instructor: 'Trisha Posadas', room: '', days: [4], start: '15:00', end: '18:00', color: colors.orange, notes: 'IT314 • IT 3A', reminderEnabled: false },
  { id: 'c9', subject: 'IT Elective 1', instructor: 'Raymark John A. Macapaz', room: '106', days: [0], start: '19:30', end: '22:00', color: colors.cyan, notes: 'IT 315 • IT 3A', reminderEnabled: false },
  { id: 'c10', subject: 'IT Elective 1', instructor: 'Raymark John A. Macapaz', room: '', days: [3], start: '17:00', end: '19:00', color: colors.cyan, notes: 'IT 315 • IT 3A', reminderEnabled: false },
  { id: 'c11', subject: 'Technopreneurship', instructor: 'Ms. Lheide Marie L. Baracao', room: '301', days: [0], start: '16:30', end: '18:30', color: colors.pink, notes: 'ES211a • IT 3A', reminderEnabled: false },
  { id: 'c12', subject: 'Technopreneurship', instructor: 'Ms. Lheide Marie L. Baracao', room: '', days: [3], start: '15:00', end: '16:30', color: colors.pink, notes: 'ES211a • IT 3A', reminderEnabled: false },
];

export function createSampleEvents(): EventItem[] {
  const nextDate = (offset: number) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return dateKey(date);
  };

  return [
    { id: 'e1', title: 'Integration techniques', type: 'Quiz', subject: 'Calculus II', date: nextDate(1), time: '09:00', location: 'Science 204', notes: '', done: false },
    { id: 'e2', title: 'Problem set 04', type: 'Assignment', subject: 'Computer Science', date: nextDate(2), time: '23:59', location: 'Campus LMS', notes: 'Complete exercises 1–8 on linked lists. Submit one PDF through the Campus LMS.', done: false },
    { id: 'e3', title: 'Campus wayfinding', type: 'Project Deadline', subject: 'Design Thinking', date: nextDate(5), time: '18:00', location: '', notes: '', done: false },
    { id: 'e4', title: 'Physics midterm', type: 'Examination', subject: 'Physics I', date: nextDate(7), time: '13:00', location: 'Physics 112', notes: '', done: false },
    { id: 'e5', title: 'Fall campus social', type: 'School Event', subject: 'Student Union', date: nextDate(9), time: '17:00', location: 'Campus green', notes: '', done: false },
  ];
}
