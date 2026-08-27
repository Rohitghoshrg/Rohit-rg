import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  CheckCircle2,
  Sparkles,
  Plus,
  AlertTriangle,
  Check,
  Calendar,
  AlertCircle,
  PlayCircle,
  Hourglass,
  ArrowUpRight,
  Flame,
  Zap,
} from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import { TaskCard } from '../TaskCard';
import {
  formatTimeDisplay,
  getFormattedHeaderDate,
  getSmartGreeting,
  getTodayDateString,
  getTaskTimingDetails,
  detectTimeConflicts,
} from '../../utils/dateUtils';
import { CategoryIcon } from '../CategoryIcon';

export const HomeView: React.FC = () => {
  const {
    tasks,
    categories,
    settings,
    profile,
    currentTime,
    setIsAddTaskModalOpen,
    completeTask,
    setActiveTab,
    setEditingTask,
  } = useTaskContext();

  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  const todayStr = getTodayDateString();
  const formattedHeaderDate = getFormattedHeaderDate(currentTime);
  const smartGreeting = getSmartGreeting(currentTime, profile.name || 'RG');

  // All tasks scheduled for today
  const todayAllTasks = tasks.filter(t => t.date === todayStr);

  // Today's ACTIVE tasks (not completed and not expired) sorted chronologically by start time
  const todayActiveTasks = todayAllTasks
    .filter(t => t.status === 'active')
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Time conflicts detection for today's active tasks
  const conflicts = detectTimeConflicts(todayActiveTasks);

  // Filtered tasks by category chip
  const filteredActiveTasks =
    selectedCategoryFilter === 'all'
      ? todayActiveTasks
      : todayActiveTasks.filter(t => t.category === selectedCategoryFilter);

  // Progress metrics
  const completedCount = todayAllTasks.filter(t => t.status === 'completed').length;
  const expiredCount = todayAllTasks.filter(t => t.status === 'expired').length;
  const activeCount = todayActiveTasks.length;
  const totalCount = todayAllTasks.length;

  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const remainingCount = activeCount;

  // Identify currently ongoing task (ACTIVE/NOW)
  const currentRunningTask = todayActiveTasks.find(t => {
    const timing = getTaskTimingDetails(t, currentTime);
    return timing.isOngoing;
  });

  // If no running task, identify next upcoming task
  const nextUpcomingTask = !currentRunningTask
    ? todayActiveTasks.find(t => {
        const timing = getTaskTimingDetails(t, currentTime);
        return timing.startsInSeconds > 0;
      })
    : null;

  // Spotlight task is either running task or next upcoming task
  const spotlightTask = currentRunningTask || nextUpcomingTask || null;
  const isSpotlightRunning = Boolean(currentRunningTask);

  const spotlightCategory = spotlightTask
    ? categories.find(c => c.id === spotlightTask.category)
    : null;

  const spotlightTiming = spotlightTask
    ? getTaskTimingDetails(spotlightTask, currentTime)
    : null;

  return (
    <div id="home-dashboard-bento" className="space-y-6 pb-6">
      {/* 1. Time Conflict Alert Banner if any overlap exists */}
      {conflicts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          id="time-conflict-warning-banner"
          className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <span>⚠️ Time Conflict Detected</span>
                <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-amber-200/60 dark:bg-amber-900/80">
                  {conflicts.length} {conflicts.length === 1 ? 'Overlap' : 'Overlaps'}
                </span>
              </h4>
              <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-0.5">
                "{conflicts[0].task1.title}" overlaps with "{conflicts[0].task2.title}".
              </p>
            </div>
          </div>
          <button
            id="resolve-conflict-btn"
            onClick={() => {
              setEditingTask(conflicts[0].task2);
              setIsAddTaskModalOpen(true);
            }}
            className="self-end sm:self-center px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-all active:scale-95 shrink-0"
          >
            Adjust Time
          </button>
        </motion.div>
      )}

      {/* 2. Top Bento Row: Digital Clock & Progress */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Live Digital Clock Widget */}
        <div
          id="home-live-digital-clock-card"
          className="md:col-span-5 lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between relative overflow-hidden"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Clock
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Local Time
              </span>
            </div>

            {/* Big Live Digital Clock Display */}
            <div className="my-2">
              <div className="text-4xl sm:text-5xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-slate-100">
                {currentTime.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formattedHeaderDate}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <img
                src={profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={profile.name}
                className="w-5 h-5 rounded-full object-cover ring-1 ring-indigo-500/40"
                referrerPolicy="no-referrer"
              />
              <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
                {profile.name}
              </span>
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {smartGreeting.greeting} {smartGreeting.emoji}
            </span>
          </div>
        </div>

        {/* Today's Progress Card */}
        <div
          id="home-todays-progress-card"
          className="md:col-span-7 lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
              <div>
                <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>Today's Progress</span>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50">
                    {completedCount} / {totalCount} Tasks
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {totalCount === 0
                    ? 'No tasks scheduled for today yet'
                    : remainingCount === 0
                    ? 'All tasks completed! Great work today.'
                    : `${remainingCount} ${remainingCount === 1 ? 'task' : 'tasks'} remaining`}
                </p>
              </div>

              <div className="text-right flex sm:flex-col items-center sm:items-end justify-between">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                  {progressPercent}%
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Completed</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-4 rounded-full overflow-hidden p-0.5 relative">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="bg-indigo-600 h-full rounded-full shadow-sm"
              />
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-100/80 dark:border-slate-700/50 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Completed</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{completedCount}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-100/80 dark:border-slate-700/50 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pending</p>
              <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">{activeCount}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-100/80 dark:border-slate-700/50 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Expired</p>
              <p className="text-xl font-bold text-rose-500 mt-0.5">{expiredCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Middle Spotlight Row: Current Active Task OR Up Next Task */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-12">
          {spotlightTask && spotlightTiming ? (
            <div
              id="spotlight-task-banner"
              className={`p-6 sm:p-7 rounded-[2.25rem] text-white relative overflow-hidden shadow-lg transition-all duration-300 ${
                isSpotlightRunning
                  ? 'bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 border-2 border-indigo-400/40 shadow-indigo-900/30'
                  : 'bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 border border-slate-700/50 shadow-slate-950/40'
              }`}
            >
              {/* Subtle background aura */}
              <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-3 flex-1 min-w-0">
                  {/* Badge: NOW or UP NEXT */}
                  <div className="flex items-center gap-2">
                    {isSpotlightRunning ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 font-extrabold text-xs tracking-wider uppercase shadow-md shadow-emerald-500/30 animate-pulse">
                        <span className="w-2 h-2 rounded-full bg-slate-950" />
                        🟢 NOW
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500 text-white font-extrabold text-xs tracking-wider uppercase shadow-md">
                        <Hourglass className="w-3.5 h-3.5" />
                        UP NEXT
                      </span>
                    )}

                    {spotlightCategory && (
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold text-white shadow-sm"
                        style={{ backgroundColor: spotlightCategory.color }}
                      >
                        <CategoryIcon name={spotlightCategory.icon} className="w-3 h-3" />
                        <span>{spotlightCategory.name}</span>
                      </span>
                    )}
                  </div>

                  {/* Task Title & Description */}
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight line-clamp-1">
                      {spotlightTask.title}
                    </h3>
                    {spotlightTask.description && (
                      <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 mt-1 max-w-2xl leading-relaxed">
                        {spotlightTask.description}
                      </p>
                    )}
                  </div>

                  {/* Time Range */}
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-indigo-200">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-300" />
                      {formatTimeDisplay(spotlightTask.startTime, settings.timeFormat)} —{' '}
                      {formatTimeDisplay(spotlightTask.endTime, settings.timeFormat)}
                    </span>
                  </div>
                </div>

                {/* Right: Live Countdown Clock & Complete Action */}
                <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-4 w-full md:w-auto shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-white/10">
                  <div className="text-left md:text-right">
                    <p className="text-[11px] uppercase font-bold tracking-widest text-indigo-200">
                      {isSpotlightRunning ? 'Time Remaining' : 'Starts In'}
                    </p>
                    <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight mt-0.5">
                      {spotlightTiming.countdownFormatted}
                    </div>
                  </div>

                  <button
                    id={`spotlight-complete-btn-${spotlightTask.id}`}
                    onClick={() => completeTask(spotlightTask.id)}
                    className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Mark Complete</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 sm:p-7 rounded-[2.25rem] bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">
                  Schedule Clean
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {todayAllTasks.length > 0 && completedCount === totalCount
                    ? 'All tasks completed today! 🎉'
                    : 'No active tasks running right now'}
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-md">
                  {todayAllTasks.length > 0 && completedCount === totalCount
                    ? 'You have accomplished every scheduled task for today.'
                    : 'Schedule upcoming tasks to receive smart countdowns and notifications.'}
                </p>
              </div>

              <button
                onClick={() => setIsAddTaskModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Add New Task</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4. Today's Tasks Timeline Section */}
      <div
        id="home-todays-tasks-section"
        className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden"
      >
        {/* Section Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span>Today's Tasks</span>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {filteredActiveTasks.length} Active
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Only upcoming and active tasks appear here. Completed tasks move to History.
            </p>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setSelectedCategoryFilter('all')}
              className={`shrink-0 px-3 py-1 rounded-xl text-xs font-bold transition-all border ${
                selectedCategoryFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              All ({todayActiveTasks.length})
            </button>
            {categories.map(cat => {
              const count = todayActiveTasks.filter(t => t.category === cat.id).length;
              if (count === 0) return null;
              const isSelected = selectedCategoryFilter === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                    isSelected
                      ? 'text-white border-transparent shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                  style={{
                    backgroundColor: isSelected ? cat.color : undefined,
                  }}
                >
                  <CategoryIcon name={cat.icon} className="w-3 h-3" />
                  <span>{cat.name}</span>
                  <span className="opacity-75 text-[10px]">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Task List */}
        <div className="p-6 space-y-3.5">
          {filteredActiveTasks.length > 0 ? (
            <AnimatePresence>
              {filteredActiveTasks.map(task => {
                const isConflicted = conflicts.some(
                  c => c.task1.id === task.id || c.task2.id === task.id
                );
                const conflictMatch = conflicts.find(
                  c => c.task1.id === task.id || c.task2.id === task.id
                );
                const otherTaskTitle = conflictMatch
                  ? conflictMatch.task1.id === task.id
                    ? conflictMatch.task2.title
                    : conflictMatch.task1.title
                  : '';

                return (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isConflicted={isConflicted}
                    conflictMessage={
                      isConflicted ? `⚠️ Time conflict with "${otherTaskTitle}"` : undefined
                    }
                  />
                );
              })}
            </AnimatePresence>
          ) : (
            <div className="rounded-3xl p-10 bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-200/80 dark:border-slate-800 text-center flex flex-col items-center justify-center my-2">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                {todayAllTasks.length > 0 && completedCount === totalCount
                  ? 'All tasks completed for today!'
                  : 'No active tasks scheduled for today'}
              </h4>
              <p className="text-xs text-slate-400 max-w-xs mt-1 mb-4">
                {todayAllTasks.length > 0 && completedCount === totalCount
                  ? 'View the History tab to review completed work.'
                  : 'Click below to schedule your daily tasks.'}
              </p>
              <button
                id="empty-schedule-add-btn"
                onClick={() => setIsAddTaskModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all active:scale-95"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                Schedule Task
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

