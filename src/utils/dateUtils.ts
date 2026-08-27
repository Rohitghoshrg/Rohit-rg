import { ReminderOption, RepeatOption, Task } from '../types';

export function padZero(num: number): string {
  return num.toString().padStart(2, '0');
}

export function formatDateToISO(date: Date): string {
  const y = date.getFullYear();
  const m = padZero(date.getMonth() + 1);
  const d = padZero(date.getDate());
  return `${y}-${m}-${d}`;
}

export function getTodayDateString(): string {
  return formatDateToISO(new Date());
}

export function parseDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getTaskDateTime(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

export function formatTimeDisplay(timeStr: string, format: '12h' | '24h' = '12h'): string {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes)) return timeStr;

  if (format === '24h') {
    return `${padZero(hours)}:${padZero(minutes)}`;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${padZero(minutes)} ${period}`;
}

export interface SmartGreetingInfo {
  greeting: string;
  emoji: string;
  fullGreeting: string;
}

export function getSmartGreeting(now: Date = new Date(), userName: string = 'RG'): SmartGreetingInfo {
  const hours = now.getHours();
  let greeting = 'Good Morning';
  let emoji = '👋';

  if (hours >= 5 && hours < 12) {
    greeting = `Good Morning, ${userName}`;
    emoji = '👋';
  } else if (hours >= 12 && hours < 17) {
    greeting = `Good Afternoon, ${userName}`;
    emoji = '☀️';
  } else if (hours >= 17 && hours < 21) {
    greeting = `Good Evening, ${userName}`;
    emoji = '🌆';
  } else {
    greeting = `Good Night, ${userName}`;
    emoji = '🌙';
  }

  return {
    greeting,
    emoji,
    fullGreeting: `${greeting} ${emoji}`,
  };
}

export function getGreeting(now: Date = new Date()): string {
  return getSmartGreeting(now).greeting;
}

export function getFormattedHeaderDate(date: Date = new Date()): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const dayName = days[date.getDay()];
  const dayNumber = date.getDate();
  const monthName = months[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName}, ${dayNumber} ${monthName} ${year}`;
}

export function getReminderMinutes(reminder: ReminderOption, customMinutes?: number): number {
  switch (reminder) {
    case 'none':
      return -1;
    case 'at_time':
      return 0;
    case '5m':
      return 5;
    case '10m':
      return 10;
    case '15m':
      return 15;
    case '30m':
      return 30;
    case '1h':
      return 60;
    case 'custom':
      return customMinutes !== undefined ? customMinutes : 10;
    default:
      return 0;
  }
}

export function calculateNextOccurrence(task: Task): Task | null {
  if (task.repeat === 'none') return null;

  const currentTaskDate = parseDateString(task.date);
  const nextDate = new Date(currentTaskDate);

  if (task.repeat === 'daily') {
    nextDate.setDate(nextDate.getDate() + 1);
  } else if (task.repeat === 'weekly') {
    nextDate.setDate(nextDate.getDate() + 7);
  } else if (task.repeat === 'monthly') {
    nextDate.setMonth(nextDate.getMonth() + 1);
  } else if (task.repeat === 'custom' && task.repeatCustomDays && task.repeatCustomDays.length > 0) {
    let found = false;
    for (let i = 1; i <= 7; i++) {
      const candidate = new Date(currentTaskDate);
      candidate.setDate(candidate.getDate() + i);
      if (task.repeatCustomDays.includes(candidate.getDay())) {
        nextDate.setTime(candidate.getTime());
        found = true;
        break;
      }
    }
    if (!found) {
      nextDate.setDate(nextDate.getDate() + 1);
    }
  }

  const newDateStr = formatDateToISO(nextDate);

  return {
    ...task,
    id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    date: newDateStr,
    status: 'active',
    completedAt: undefined,
    expiredAt: undefined,
    snoozedUntil: undefined,
    reminderSent: false,
    startNotificationSent: false,
    endNotificationSent: false,
    createdAt: new Date().toISOString(),
    recurrenceParentId: task.recurrenceParentId || task.id,
  };
}

export type DynamicTaskState = 'UPCOMING' | 'ACTIVE' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';

export interface TaskTimingDetails {
  state: DynamicTaskState;
  startDT: Date;
  endDT: Date;
  isOngoing: boolean;
  isUpcoming: boolean;
  isExpired: boolean;
  isCompleted: boolean;
  remainingSeconds: number; // For active task: seconds until end
  startsInSeconds: number; // For upcoming task: seconds until start
  countdownFormatted: string; // e.g. "01h 42m 18s"
  shortCountdown: string; // e.g. "1h 42m" or "25m"
}

export function getTaskTimingDetails(task: Task, now: Date = new Date()): TaskTimingDetails {
  const startDT = getTaskDateTime(task.date, task.startTime);
  let endDT = getTaskDateTime(task.date, task.endTime);

  // If endTime is before startTime, it crosses midnight into the next day
  if (endDT.getTime() < startDT.getTime()) {
    endDT = new Date(endDT.getTime() + 24 * 60 * 60 * 1000);
  }

  const nowMs = now.getTime();
  const startMs = startDT.getTime();
  const endMs = endDT.getTime();

  let state: DynamicTaskState = 'UPCOMING';
  if (task.status === 'completed') {
    state = 'COMPLETED';
  } else if (task.status === 'cancelled') {
    state = 'CANCELLED';
  } else if (task.status === 'expired' || nowMs >= endMs) {
    state = 'EXPIRED';
  } else if (nowMs >= startMs && nowMs < endMs) {
    state = 'ACTIVE';
  } else {
    state = 'UPCOMING';
  }

  const remainingSeconds = Math.max(0, Math.floor((endMs - nowMs) / 1000));
  const startsInSeconds = Math.max(0, Math.floor((startMs - nowMs) / 1000));

  const targetSeconds = state === 'ACTIVE' ? remainingSeconds : startsInSeconds;
  const countdownFormatted = formatCountdownHMS(targetSeconds);
  const shortCountdown = formatShortCountdown(targetSeconds);

  return {
    state,
    startDT,
    endDT,
    isOngoing: state === 'ACTIVE',
    isUpcoming: state === 'UPCOMING',
    isExpired: state === 'EXPIRED',
    isCompleted: state === 'COMPLETED',
    remainingSeconds,
    startsInSeconds,
    countdownFormatted,
    shortCountdown,
  };
}

export function formatCountdownHMS(totalSecs: number): string {
  if (totalSecs <= 0) return '00h 00m 00s';
  const hours = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  return `${padZero(hours)}h ${padZero(mins)}m ${padZero(secs)}s`;
}

export function formatShortCountdown(totalSecs: number): string {
  if (totalSecs <= 0) return 'now';
  const hours = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${mins}m`;
}

export function isTaskExpired(task: Task, now: Date = new Date()): boolean {
  if (task.status !== 'active') return false;
  let endDateTime = getTaskDateTime(task.date, task.endTime);
  const startDateTime = getTaskDateTime(task.date, task.startTime);

  if (endDateTime < startDateTime) {
    endDateTime = new Date(endDateTime.getTime() + 24 * 60 * 60 * 1000);
  }

  return now.getTime() >= endDateTime.getTime();
}

export function getTimeUntilMinutes(targetDateTime: Date, now: Date = new Date()): number {
  return Math.round((targetDateTime.getTime() - now.getTime()) / (60 * 1000));
}

export function formatTimeAgoOrRemaining(minutes: number): string {
  if (minutes === 0) return 'Just now';
  if (minutes > 0) {
    if (minutes < 60) return `in ${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMins = minutes % 60;
    return remainingMins > 0 ? `in ${hours}h ${remainingMins}m` : `in ${hours}h`;
  } else {
    const pastMinutes = Math.abs(minutes);
    if (pastMinutes < 60) return `${pastMinutes}m ago`;
    const hours = Math.floor(pastMinutes / 60);
    return `${hours}h ago`;
  }
}

export interface TimeConflict {
  task1: Task;
  task2: Task;
  message: string;
}

export function detectTimeConflicts(tasks: Task[]): TimeConflict[] {
  const activeOrUpcoming = tasks.filter(t => t.status === 'active');
  const conflicts: TimeConflict[] = [];

  for (let i = 0; i < activeOrUpcoming.length; i++) {
    for (let j = i + 1; j < activeOrUpcoming.length; j++) {
      const t1 = activeOrUpcoming[i];
      const t2 = activeOrUpcoming[j];

      if (t1.date !== t2.date) continue;

      const s1 = getTaskDateTime(t1.date, t1.startTime).getTime();
      let e1 = getTaskDateTime(t1.date, t1.endTime).getTime();
      if (e1 < s1) e1 += 24 * 60 * 60 * 1000;

      const s2 = getTaskDateTime(t2.date, t2.startTime).getTime();
      let e2 = getTaskDateTime(t2.date, t2.endTime).getTime();
      if (e2 < s2) e2 += 24 * 60 * 60 * 1000;

      // Overlap condition: s1 < e2 && s2 < e1
      if (s1 < e2 && s2 < e1) {
        conflicts.push({
          task1: t1,
          task2: t2,
          message: `"${t1.title}" overlaps with "${t2.title}"`,
        });
      }
    }
  }

  return conflicts;
}

