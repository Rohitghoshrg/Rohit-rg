import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ActiveAlert,
  ActiveTab,
  Category,
  Priority,
  ReminderOption,
  RepeatOption,
  SoundType,
  Task,
  TaskStatus,
  UserProfile,
  UserSettings,
} from '../types';
import { playCompleteSound, playSound } from '../utils/audio';
import {
  calculateNextOccurrence,
  formatDateToISO,
  formatTimeDisplay,
  getReminderMinutes,
  getTaskDateTime,
  getTodayDateString,
  isTaskExpired,
} from '../utils/dateUtils';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
  sendBrowserNotification,
  triggerDeviceVibration,
} from '../utils/notifications';
import {
  clearAllAppData,
  DEFAULT_CATEGORIES,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  loadCategoriesFromStorage,
  loadProfileFromStorage,
  loadSettingsFromStorage,
  loadTasksFromStorage,
  saveCategoriesToStorage,
  saveProfileToStorage,
  saveSettingsToStorage,
  saveTasksToStorage,
} from '../utils/storage';

interface TaskContextType {
  tasks: Task[];
  categories: Category[];
  settings: UserSettings;
  profile: UserProfile;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeAlerts: ActiveAlert[];
  currentTime: Date;
  selectedCalendarDate: string;
  setSelectedCalendarDate: (dateStr: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Modal controls
  isAddTaskModalOpen: boolean;
  setIsAddTaskModalOpen: (open: boolean) => void;
  editingTask: Task | null;
  setEditingTask: (task: Task | null) => void;
  isCategoryModalOpen: boolean;
  setIsCategoryModalOpen: (open: boolean) => void;
  
  // Permissions & notifications
  notificationPermission: NotificationPermission;
  requestPermission: () => Promise<NotificationPermission>;
  
  // Operations
  addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'status' | 'userId'>) => Task;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  completeTask: (taskId: string) => void;
  reactivateTask: (taskId: string) => void;
  snoozeTask: (taskId: string, minutes: number) => void;
  dismissAlert: (alertId: string) => void;
  dismissAllAlerts: () => void;
  
  // Customization
  addCategory: (category: Omit<Category, 'id'>) => Category;
  deleteCategory: (id: string) => void;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  updateProfile: (newProfile: Partial<UserProfile>) => void;
  testNotificationSound: (sound?: SoundType) => void;
  triggerManualAlertTest: () => void;
  
  // Data management
  exportTasksJSON: () => void;
  exportTasksCSV: () => void;
  importTasksJSON: (fileContent: string) => boolean;
  resetAllData: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>(getTodayDateString());
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  const initializedRef = useRef(false);

  // Initialize data on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && !initializedRef.current) {
      initializedRef.current = true;
      const loadedTasks = loadTasksFromStorage();
      const loadedCats = loadCategoriesFromStorage();
      const loadedSettings = loadSettingsFromStorage();
      const loadedProfile = loadProfileFromStorage();
      
      setTasks(loadedTasks);
      setCategories(loadedCats);
      setSettings(loadedSettings);
      setProfile(loadedProfile);
      setNotificationPermission(getNotificationPermissionStatus());
    }
  }, []);

  // Sync state to storage
  useEffect(() => {
    if (initializedRef.current) {
      saveTasksToStorage(tasks);
    }
  }, [tasks]);

  useEffect(() => {
    if (initializedRef.current) {
      saveCategoriesToStorage(categories);
    }
  }, [categories]);

  useEffect(() => {
    if (initializedRef.current) {
      saveSettingsToStorage(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (initializedRef.current) {
      saveProfileToStorage(profile);
    }
  }, [profile]);

  // Handle dark/light theme switching
  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;
      const isDark =
        settings.theme === 'dark' ||
        (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();

    if (settings.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [settings.theme]);

  // Real-time clock update (every second)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Request browser permission
  const requestPermission = useCallback(async () => {
    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
    return perm;
  }, []);

  // Notification sound test
  const testNotificationSound = useCallback((soundType?: SoundType) => {
    playSound(soundType || settings.sound);
    if (settings.vibration) {
      triggerDeviceVibration();
    }
  }, [settings.sound, settings.vibration]);

  // Automated Task Engine: Evaluation Loop (Runs every 3 seconds)
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = new Date();
      
      setTasks(prevTasks => {
        let hasChanges = false;
        const newTasks = [...prevTasks];
        const newOccurrencesToAdd: Task[] = [];

        newTasks.forEach((task, index) => {
          if (task.status !== 'active') return;

          const startDateTime = getTaskDateTime(task.date, task.startTime);
          let endDateTime = getTaskDateTime(task.date, task.endTime);
          if (endDateTime < startDateTime) {
            endDateTime = new Date(endDateTime.getTime() + 24 * 60 * 60 * 1000);
          }

          // 1. Check Automatic Expiration
          if (settings.autoExpireTasks && now.getTime() >= endDateTime.getTime()) {
            hasChanges = true;
            newTasks[index] = {
              ...task,
              status: 'expired',
              expiredAt: now.toISOString(),
            };

            // If recurring, generate next occurrence
            if (task.repeat !== 'none') {
              const nextOccurrence = calculateNextOccurrence(task);
              if (nextOccurrence) {
                newOccurrencesToAdd.push(nextOccurrence);
              }
            }

            // Optional missed alert
            if (settings.missedTaskAlertEnabled && task.notificationEnabled) {
              const alertMsg = `Task "${task.title}" has expired without completion.`;
              sendBrowserNotification(`⏰ Task Expired: ${task.title}`, {
                body: `End time was ${formatTimeDisplay(task.endTime, settings.timeFormat)}. Moved to History.`,
                vibratePattern: [100, 50, 100],
              });
              
              setActiveAlerts(prev => [
                ...prev,
                {
                  id: 'alert_' + Date.now() + '_' + task.id,
                  taskId: task.id,
                  task: newTasks[index],
                  type: 'expired',
                  message: alertMsg,
                  timestamp: now.toISOString(),
                }
              ]);
            }
            return;
          }

          // 2. Check Reminder Trigger
          if (
            task.notificationEnabled &&
            settings.taskReminderEnabled &&
            task.reminder !== 'none' &&
            !task.reminderSent
          ) {
            const reminderMinutes = getReminderMinutes(task.reminder, task.customReminderMinutes);
            const reminderTime = new Date(startDateTime.getTime() - reminderMinutes * 60 * 1000);
            
            // If snoozed, check snoozed timestamp instead
            const isSnoozedDue = task.snoozedUntil ? now.getTime() >= new Date(task.snoozedUntil).getTime() : false;
            const isStandardReminderDue = !task.snoozedUntil && now.getTime() >= reminderTime.getTime() && now.getTime() < startDateTime.getTime();

            if (isSnoozedDue || isStandardReminderDue) {
              hasChanges = true;
              newTasks[index] = {
                ...task,
                reminderSent: true,
                snoozedUntil: undefined,
              };

              const timeStr = reminderMinutes === 0 ? 'starting now' : `starts in ${reminderMinutes} minutes`;
              const msg = `Upcoming Task: "${task.title}" ${timeStr} (${formatTimeDisplay(task.startTime, settings.timeFormat)})`;

              // Trigger Sound & Vibration & System Notification
              playSound(settings.sound);
              if (settings.vibration) triggerDeviceVibration();
              sendBrowserNotification(`🔔 Upcoming Task Reminder`, {
                body: `"${task.title}" ${timeStr}`,
                vibratePattern: [200, 100, 200],
              });

              // Add to in-app interactive banner
              setActiveAlerts(prev => {
                if (prev.some(a => a.taskId === task.id && a.type === 'reminder')) return prev;
                return [
                  ...prev,
                  {
                    id: 'alert_rem_' + Date.now() + '_' + task.id,
                    taskId: task.id,
                    task: newTasks[index],
                    type: 'reminder',
                    message: msg,
                    timestamp: now.toISOString(),
                  }
                ];
              });
            }
          }

          // 3. Check Task Start Time Alert
          if (
            task.notificationEnabled &&
            settings.taskStartAlertEnabled &&
            !task.startNotificationSent &&
            now.getTime() >= startDateTime.getTime() &&
            now.getTime() < endDateTime.getTime()
          ) {
            hasChanges = true;
            newTasks[index] = {
              ...task,
              startNotificationSent: true,
            };

            const msg = `It's time! "${task.title}" starts now (${formatTimeDisplay(task.startTime, settings.timeFormat)})`;

            playSound(settings.sound);
            if (settings.vibration) triggerDeviceVibration([300, 100, 300]);
            sendBrowserNotification(`📚 Task Started!`, {
              body: msg,
              vibratePattern: [300, 100, 300],
            });

            setActiveAlerts(prev => {
              if (prev.some(a => a.taskId === task.id && a.type === 'start')) return prev;
              return [
                ...prev,
                {
                  id: 'alert_start_' + Date.now() + '_' + task.id,
                  taskId: task.id,
                  task: newTasks[index],
                  type: 'start',
                  message: msg,
                  timestamp: now.toISOString(),
                }
              ];
            });
          }
        });

        if (newOccurrencesToAdd.length > 0) {
          return [...newTasks, ...newOccurrencesToAdd];
        }

        return hasChanges ? newTasks : prevTasks;
      });
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [settings]);

  // Operations: Add Task
  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'status' | 'userId'>): Task => {
    const newTask: Task = {
      ...taskData,
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      userId: profile.userId,
      status: 'active',
      createdAt: new Date().toISOString(),
      reminderSent: false,
      startNotificationSent: false,
      endNotificationSent: false,
    };

    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, [profile.userId]);

  // Operations: Update Task
  const updateTask = useCallback((taskId: string, updates: Partial<Task>) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== taskId) return t;
        const timeChanged = updates.startTime !== undefined || updates.date !== undefined || updates.reminder !== undefined;
        return {
          ...t,
          ...updates,
          reminderSent: timeChanged ? false : t.reminderSent,
          startNotificationSent: timeChanged ? false : t.startNotificationSent,
        };
      })
    );
  }, []);

  // Operations: Delete Task
  const deleteTask = useCallback((taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setActiveAlerts(prev => prev.filter(a => a.taskId !== taskId));
  }, []);

  // Operations: Complete Task
  const completeTask = useCallback((taskId: string) => {
    const now = new Date();
    let completedTaskItem: Task | null = null;
    let nextOccurrence: Task | null = null;

    setTasks(prev => {
      const updated = prev.map(t => {
        if (t.id === taskId) {
          completedTaskItem = {
            ...t,
            status: 'completed' as TaskStatus,
            completedAt: now.toISOString(),
          };
          if (t.repeat !== 'none') {
            nextOccurrence = calculateNextOccurrence(t);
          }
          return completedTaskItem;
        }
        return t;
      });

      if (nextOccurrence) {
        return [...updated, nextOccurrence];
      }
      return updated;
    });

    // Remove active alerts for this task
    setActiveAlerts(prev => prev.filter(a => a.taskId !== taskId));

    // Play victory sound & confetti
    if (settings.enableConfetti) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'],
        });
      } catch (e) {
        console.warn(e);
      }
    }
    playCompleteSound();
  }, [settings.enableConfetti]);

  // Reactivate task (from history back to active)
  const reactivateTask = useCallback((taskId: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            status: 'active',
            completedAt: undefined,
            expiredAt: undefined,
            reminderSent: false,
            startNotificationSent: false,
          };
        }
        return t;
      })
    );
  }, []);

  // Snooze Task
  const snoozeTask = useCallback((taskId: string, minutes: number) => {
    const snoozeUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            reminderSent: false,
            snoozedUntil: snoozeUntil,
          };
        }
        return t;
      })
    );

    // Dismiss current alert
    setActiveAlerts(prev => prev.filter(a => a.taskId !== taskId));

    // Brief confirmation
    sendBrowserNotification(`⏰ Snoozed for ${minutes} mins`, {
      body: `We will remind you again in ${minutes} minutes.`,
    });
  }, []);

  // Dismiss alert
  const dismissAlert = useCallback((alertId: string) => {
    setActiveAlerts(prev => prev.filter(a => a.id !== alertId));
  }, []);

  const dismissAllAlerts = useCallback(() => {
    setActiveAlerts([]);
  }, []);

  // Add Category
  const addCategory = useCallback((categoryData: Omit<Category, 'id'>): Category => {
    const newCat: Category = {
      ...categoryData,
      id: 'cat_custom_' + Date.now(),
      isCustom: true,
    };
    setCategories(prev => [...prev, newCat]);
    return newCat;
  }, []);

  // Delete Category
  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  }, []);

  // Update Settings
  const updateSettings = useCallback((newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  // Update Profile
  const updateProfile = useCallback((newProfile: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...newProfile }));
  }, []);

  // Manual Alert Trigger Test for testing in UI
  const triggerManualAlertTest = useCallback(() => {
    const testTask = tasks[0] || {
      id: 'test_task_0',
      userId: profile.userId,
      title: 'Study CSE Algorithm Notes',
      date: getTodayDateString(),
      startTime: '19:00',
      endTime: '20:00',
      category: 'cat_study',
      priority: 'high' as Priority,
      reminder: '10m' as ReminderOption,
      repeat: 'none' as RepeatOption,
      notificationEnabled: true,
      status: 'active' as TaskStatus,
      createdAt: new Date().toISOString(),
    };

    playSound(settings.sound);
    if (settings.vibration) triggerDeviceVibration();
    sendBrowserNotification(`🔔 Upcoming Task — ${testTask.title} starts in 10 minutes.`, {
      body: `Tap to open the planner.`,
    });

    setActiveAlerts(prev => [
      ...prev,
      {
        id: 'test_alert_' + Date.now(),
        taskId: testTask.id,
        task: testTask,
        type: 'reminder',
        message: `Upcoming Task — ${testTask.title} starts in 10 minutes.`,
        timestamp: new Date().toISOString(),
      }
    ]);
  }, [tasks, profile.userId, settings.sound, settings.vibration]);

  // Export JSON
  const exportTasksJSON = useCallback(() => {
    const exportData = {
      exportDate: new Date().toISOString(),
      version: '1.0',
      user: profile,
      categories,
      tasks,
      settings,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `daily-tasks-backup-${getTodayDateString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }, [profile, categories, tasks, settings]);

  // Export CSV
  const exportTasksCSV = useCallback(() => {
    const headers = ['ID', 'Title', 'Date', 'StartTime', 'EndTime', 'Category', 'Priority', 'Status', 'CreatedAt', 'CompletedAt'];
    const rows = tasks.map(t => {
      const catObj = categories.find(c => c.id === t.category);
      const catName = catObj ? catObj.name : t.category;
      return [
        t.id,
        `"${(t.title || '').replace(/"/g, '""')}"`,
        t.date,
        t.startTime,
        t.endTime,
        `"${catName}"`,
        t.priority,
        t.status,
        t.createdAt,
        t.completedAt || '',
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent([headers.join(','), ...rows].join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', csvContent);
    downloadAnchor.setAttribute('download', `tasks-export-${getTodayDateString()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }, [tasks, categories]);

  // Import JSON
  const importTasksJSON = useCallback((fileContent: string): boolean => {
    try {
      const parsed = JSON.parse(fileContent);
      if (Array.isArray(parsed.tasks)) {
        setTasks(parsed.tasks);
        if (Array.isArray(parsed.categories)) {
          setCategories(parsed.categories);
        }
        if (parsed.settings) {
          setSettings(prev => ({ ...prev, ...parsed.settings }));
        }
        return true;
      } else if (Array.isArray(parsed)) {
        // Flat task array
        setTasks(parsed);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  }, []);

  // Reset all data
  const resetAllData = useCallback(() => {
    clearAllAppData();
    setTasks([]);
    setCategories(DEFAULT_CATEGORIES);
    setSettings(DEFAULT_SETTINGS);
    setProfile(DEFAULT_PROFILE);
    setActiveAlerts([]);
  }, []);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        categories,
        settings,
        profile,
        activeTab,
        setActiveTab,
        activeAlerts,
        currentTime,
        selectedCalendarDate,
        setSelectedCalendarDate,
        searchQuery,
        setSearchQuery,
        isAddTaskModalOpen,
        setIsAddTaskModalOpen,
        editingTask,
        setEditingTask,
        isCategoryModalOpen,
        setIsCategoryModalOpen,
        notificationPermission,
        requestPermission,
        addTask,
        updateTask,
        deleteTask,
        completeTask,
        reactivateTask,
        snoozeTask,
        dismissAlert,
        dismissAllAlerts,
        addCategory,
        deleteCategory,
        updateSettings,
        updateProfile,
        testNotificationSound,
        triggerManualAlertTest,
        exportTasksJSON,
        exportTasksCSV,
        importTasksJSON,
        resetAllData,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};
