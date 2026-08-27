export type Priority = 'low' | 'medium' | 'high';

export type TaskStatus = 'active' | 'completed' | 'expired' | 'cancelled';

export type ReminderOption = 
  | 'none'
  | 'at_time'
  | '5m'
  | '10m'
  | '15m'
  | '30m'
  | '1h'
  | 'custom';

export type RepeatOption = 
  | 'none'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'custom';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: string; // Category ID or Name
  priority: Priority;
  reminder: ReminderOption;
  customReminderMinutes?: number;
  repeat: RepeatOption;
  repeatCustomDays?: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  notificationEnabled: boolean;
  status: TaskStatus;
  createdAt: string; // ISO String
  completedAt?: string; // ISO String
  expiredAt?: string; // ISO String
  snoozedUntil?: string; // ISO String
  reminderSent?: boolean;
  startNotificationSent?: boolean;
  endNotificationSent?: boolean;
  tags?: string[];
  recurrenceParentId?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string; // Hex or Tailwind color
  icon: string; // Lucide icon name
  isCustom?: boolean;
}

export type SoundType = 'chime' | 'bell' | 'digital' | 'zen' | 'gentle' | 'mute';

export interface UserSettings {
  taskReminderEnabled: boolean;
  taskStartAlertEnabled: boolean;
  taskEndAlertEnabled: boolean;
  missedTaskAlertEnabled: boolean;
  defaultReminder: ReminderOption;
  sound: SoundType;
  vibration: boolean;
  theme: 'light' | 'dark' | 'system';
  language: string;
  startOfWeek: 'sunday' | 'monday';
  autoExpireTasks: boolean;
  enableConfetti: boolean;
  timeFormat: '12h' | '24h';
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
  isGuest: boolean;
}

export interface ActiveAlert {
  id: string;
  taskId: string;
  task: Task;
  type: 'reminder' | 'start' | 'end' | 'expired';
  message: string;
  timestamp: string;
}

export type ActiveTab = 'home' | 'calendar' | 'all-tasks' | 'history' | 'progress' | 'settings';

export interface TaskFilterOptions {
  searchQuery: string;
  tab: 'all' | 'today' | 'tomorrow' | 'this_week' | 'upcoming' | 'completed' | 'expired';
  category: string; // 'all' or category ID
  priority: 'all' | Priority;
  sortBy: 'time' | 'priority' | 'category' | 'title';
  sortOrder: 'asc' | 'desc';
}
