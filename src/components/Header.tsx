import React from 'react';
import {
  Bell,
  BellRing,
  Sun,
  Moon,
  Search,
  Plus,
  Clock,
  Sparkles,
  User,
} from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { formatTimeDisplay, getFormattedHeaderDate, getSmartGreeting } from '../utils/dateUtils';

export const Header: React.FC = () => {
  const {
    currentTime,
    settings,
    profile,
    updateSettings,
    setIsAddTaskModalOpen,
    activeAlerts,
    triggerManualAlertTest,
    notificationPermission,
    requestPermission,
    setActiveTab,
  } = useTaskContext();

  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const formattedDate = getFormattedHeaderDate(currentTime);
  const smartGreeting = getSmartGreeting(currentTime, profile.name || 'RG');

  return (
    <header
      id="app-main-header"
      className="w-full bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md transition-colors"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        {/* Left: Eyebrow Date & Greeting */}
        <div>
          <p className="text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase text-xs mb-1">
            {formattedDate}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>{smartGreeting.greeting}</span>
            <span className="text-2xl">{smartGreeting.emoji}</span>
          </h1>
        </div>

        {/* Right: Live Clock Pill & Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3 self-end sm:self-auto">
          {/* Live Clock Pill */}
          <div
            id="header-live-clock-pill"
            className="bg-white dark:bg-slate-900 px-3.5 py-2 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-2"
          >
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-sm font-semibold font-mono text-slate-800 dark:text-slate-200">
              {currentTime.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          </div>

          {/* Browser Permission Button if not granted */}
          {notificationPermission !== 'granted' && (
            <button
              id="enable-notifications-header-btn"
              onClick={requestPermission}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-xs font-bold hover:bg-amber-100 transition-colors shadow-sm"
              title="Allow Browser Notifications"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>Enable Alerts</span>
            </button>
          )}

          {/* Test Sound / Bell Action */}
          <button
            id="test-notification-bell-btn"
            onClick={triggerManualAlertTest}
            className="relative p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
            title="Simulate Reminder Notification"
            aria-label="Simulate Notification"
          >
            <Bell className="w-4 h-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-indigo-600 ring-2 ring-white dark:ring-slate-900 animate-ping" />
            )}
          </button>

          {/* Search Shortcut */}
          <button
            id="header-search-btn"
            onClick={() => setActiveTab('all-tasks')}
            className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
            title="Search Tasks"
            aria-label="Search Tasks"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Theme Mode Segmented Switcher (White / Dark) */}
          <div
            id="header-theme-switcher"
            className="flex items-center p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm"
          >
            <button
              id="header-theme-white-btn"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                !isDark
                  ? 'bg-amber-100 text-amber-900 dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
              title="Switch to White (Light) Theme"
              aria-label="White Theme"
            >
              <Sun className={`w-3.5 h-3.5 ${!isDark ? 'text-amber-600' : ''}`} />
              <span className="hidden md:inline">White</span>
            </button>
            <button
              id="header-theme-dark-btn"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                isDark
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
              title="Switch to Dark Theme"
              aria-label="Dark Theme"
            >
              <Moon className={`w-3.5 h-3.5 ${isDark ? 'text-white' : ''}`} />
              <span className="hidden md:inline">Dark</span>
            </button>
          </div>

          {/* Profile Avatar / Setup */}
          <button
            id="header-profile-avatar-btn"
            onClick={() => setActiveTab('settings')}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shadow-sm hover:scale-105 active:scale-95 transition-all bg-indigo-50 dark:bg-indigo-950/60"
            title="Profile & Settings"
          >
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <User className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
