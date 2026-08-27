import { Category, Task, UserProfile, UserSettings } from '../types';
import { getTodayDateString, padZero } from './dateUtils';

const STORAGE_KEYS = {
  TASKS: 'smart_tasks_v1_items',
  CATEGORIES: 'smart_tasks_v1_categories',
  SETTINGS: 'smart_tasks_v1_settings',
  PROFILE: 'smart_tasks_v1_profile',
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_study', name: 'Study', color: '#3B82F6', icon: 'GraduationCap' },
  { id: 'cat_work', name: 'Work', color: '#6366F1', icon: 'Briefcase' },
  { id: 'cat_exercise', name: 'Exercise', color: '#10B981', icon: 'Dumbbell' },
  { id: 'cat_food', name: 'Food', color: '#F59E0B', icon: 'Utensils' },
  { id: 'cat_shopping', name: 'Shopping', color: '#EC4899', icon: 'ShoppingBag' },
  { id: 'cat_personal', name: 'Personal', color: '#8B5CF6', icon: 'User' },
  { id: 'cat_rest', name: 'Rest', color: '#06B6D4', icon: 'Moon' },
  { id: 'cat_other', name: 'Other', color: '#64748B', icon: 'Layers' },
];

export const DEFAULT_SETTINGS: UserSettings = {
  taskReminderEnabled: true,
  taskStartAlertEnabled: true,
  taskEndAlertEnabled: false,
  missedTaskAlertEnabled: true,
  defaultReminder: '10m',
  sound: 'chime',
  vibration: true,
  theme: 'system',
  language: 'en',
  startOfWeek: 'monday',
  autoExpireTasks: true,
  enableConfetti: true,
  timeFormat: '12h',
};

export const DEFAULT_PROFILE: UserProfile = {
  userId: 'usr_guest_' + Math.random().toString(36).substring(2, 8),
  name: 'RG',
  email: 'rg@example.com',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  createdAt: new Date().toISOString(),
  isGuest: true,
};

export function getInitialSeedTasks(): Task[] {
  const today = getTodayDateString();
  const now = new Date();
  const currentHour = now.getHours();

  // Create tasks relative to today's schedule
  const h1 = padZero(Math.max(8, (currentHour - 3 + 24) % 24));
  const h2 = padZero(Math.max(9, (currentHour - 1 + 24) % 24));
  const h3 = padZero((currentHour + 1) % 24);
  const h4 = padZero((currentHour + 3) % 24);

  return [
    {
      id: 'task_sample_1',
      userId: DEFAULT_PROFILE.userId,
      title: 'Morning Breakfast & Coffee',
      description: 'Healthy oatmeal and high protein breakfast',
      date: today,
      startTime: `${h1}:00`,
      endTime: `${h1}:45`,
      category: 'cat_food',
      priority: 'medium',
      reminder: '10m',
      repeat: 'daily',
      notificationEnabled: true,
      status: 'completed',
      createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
      completedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
    {
      id: 'task_sample_2',
      userId: DEFAULT_PROFILE.userId,
      title: 'University Class Lecture',
      description: 'Distributed Systems & Cloud Architecture lecture',
      date: today,
      startTime: `${h2}:00`,
      endTime: `${h2}:50`,
      category: 'cat_study',
      priority: 'high',
      reminder: '15m',
      repeat: 'weekly',
      notificationEnabled: true,
      status: 'completed',
      createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
      completedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    },
    {
      id: 'task_sample_3',
      userId: DEFAULT_PROFILE.userId,
      title: 'Study CSE Algorithm Notes',
      description: 'Review Dynamic Programming, Graph Traversal and LeetCode problems',
      date: today,
      startTime: `${h3}:00`,
      endTime: `${h3}:45`,
      category: 'cat_study',
      priority: 'high',
      reminder: '10m',
      repeat: 'daily',
      notificationEnabled: true,
      status: 'active',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task_sample_4',
      userId: DEFAULT_PROFILE.userId,
      title: 'Evening Workout & Cardio',
      description: '30 mins HIIT running + core workout',
      date: today,
      startTime: `${h4}:00`,
      endTime: `${h4}:45`,
      category: 'cat_exercise',
      priority: 'medium',
      reminder: '15m',
      repeat: 'daily',
      notificationEnabled: true,
      status: 'active',
      createdAt: new Date().toISOString(),
    }
  ];
}

export function loadTasksFromStorage(): Task[] {
  if (typeof window === 'undefined') return getInitialSeedTasks();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) {
      const initial = getInitialSeedTasks();
      saveTasksToStorage(initial);
      return initial;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load tasks from localStorage', err);
    return getInitialSeedTasks();
  }
}

export function saveTasksToStorage(tasks: Task[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage', err);
  }
}

export function loadCategoriesFromStorage(): Category[] {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!raw) {
      saveCategoriesToStorage(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategoriesToStorage(categories: Category[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (e) {
    console.error(e);
  }
}

export function loadSettingsFromStorage(): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsToStorage(settings: UserSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error(e);
  }
}

export function loadProfileFromStorage(): UserProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    if (parsed.name && (parsed.name.includes('Alex') || parsed.name === 'Alex Rivera')) {
      parsed.name = 'RG';
      parsed.email = 'rg@example.com';
      saveProfileToStorage(parsed);
    }
    return { ...DEFAULT_PROFILE, ...parsed };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfileToStorage(profile: UserProfile) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error(e);
  }
}

export function clearAllAppData() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
  } catch (e) {
    console.error(e);
  }
}
