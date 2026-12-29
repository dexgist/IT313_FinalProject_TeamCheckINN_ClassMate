export const colors = {
  background: '#F4F6FC',
  white: '#FFFFFF',
  navy: '#192641',
  muted: '#7888A6',
  border: '#E1E7F2',
  blue: '#4361EE',
  purple: '#8055E5',
  green: '#198B75',
  orange: '#C57924',
  cyan: '#2583AD',
  pink: '#C45181',
  lilac: '#F0EAFC',
  greenBackground: '#E6F5EF',
  red: '#E34B55',
  redBackground: '#FFF0F0',
} as const;

export const C = {
  bg: colors.background,
  white: colors.white,
  navy: colors.navy,
  muted: colors.muted,
  border: colors.border,
  blue: colors.blue,
  purple: colors.purple,
  green: colors.green,
  orange: colors.orange,
  cyan: colors.cyan,
  pink: colors.pink,
  lilac: colors.lilac,
  greenBg: colors.greenBackground,
  red: colors.red,
  redBg: colors.redBackground,
} as const;

export const subjectColors = [
  colors.blue,
  colors.purple,
  colors.green,
  colors.orange,
  colors.cyan,
  colors.pink,
];

export const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const weekdayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export const storageKey = 'classmate-local-v1';
