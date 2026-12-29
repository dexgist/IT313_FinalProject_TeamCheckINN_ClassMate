import type { ClassItem } from '../types/classmate';

export const timeInMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + (minutes || 0);
};

export function findClassConflicts(classes: ClassItem[], draft: Pick<ClassItem, 'days' | 'start' | 'end'>, excludeId?: string) {
  return classes.filter((item) => item.id !== excludeId
    && item.days.some((day) => draft.days.includes(day))
    && timeInMinutes(draft.start) < timeInMinutes(item.end)
    && timeInMinutes(draft.end) > timeInMinutes(item.start));
}
