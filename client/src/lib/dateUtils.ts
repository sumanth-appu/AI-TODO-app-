import {
  isToday, isPast, isTomorrow, isThisWeek,
  format, formatDistanceToNow, startOfDay,
} from 'date-fns';

export { isToday, isPast, isTomorrow, format };

export function isOverdue(date: string | null): boolean {
  if (!date) return false;
  return isPast(startOfDay(new Date(date))) && !isToday(new Date(date));
}

export function isDueToday(date: string | null): boolean {
  if (!date) return false;
  return isToday(new Date(date));
}

export function isDueTomorrow(date: string | null): boolean {
  if (!date) return false;
  return isTomorrow(new Date(date));
}

export function isDueThisWeek(date: string | null): boolean {
  if (!date) return false;
  return isThisWeek(new Date(date), { weekStartsOn: 1 });
}

export type DateGroup = 'overdue' | 'today' | 'tomorrow' | 'thisWeek' | 'later' | 'none';

export function getDateGroup(date: string | null): DateGroup {
  if (!date) return 'none';
  if (isOverdue(date))     return 'overdue';
  if (isDueToday(date))    return 'today';
  if (isDueTomorrow(date)) return 'tomorrow';
  if (isDueThisWeek(date)) return 'thisWeek';
  return 'later';
}

export function formatDueDate(date: string | null): string {
  if (!date) return '';
  const d = new Date(date);
  if (isToday(d))    return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isPast(d))     return formatDistanceToNow(d, { addSuffix: true });
  return format(d, 'MMM d');
}

export const GROUP_LABELS: Record<DateGroup, string> = {
  overdue:  'Overdue',
  today:    'Today',
  tomorrow: 'Tomorrow',
  thisWeek: 'This Week',
  later:    'Later',
  none:     'No Date',
};

export const GROUP_ORDER: DateGroup[] = ['overdue', 'today', 'tomorrow', 'thisWeek', 'later', 'none'];
