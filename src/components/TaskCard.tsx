import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Clock,
  Bell,
  Repeat,
  MoreVertical,
  Edit2,
  Trash2,
  RotateCcw,
  AlertCircle,
  Calendar,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { Task } from '../types';
import { useTaskContext } from '../context/TaskContext';
import {
  formatTimeDisplay,
  getTaskTimingDetails,
  formatTimeAgoOrRemaining,
} from '../utils/dateUtils';
import { CategoryIcon } from './CategoryIcon';

interface TaskCardProps {
  task: Task;
  showDate?: boolean;
  isHistoryView?: boolean;
  isConflicted?: boolean;
  conflictMessage?: string;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  showDate = false,
  isHistoryView = false,
  isConflicted = false,
  conflictMessage,
}) => {
  const {
    categories,
    settings,
    currentTime,
    completeTask,
    reactivateTask,
    deleteTask,
    setEditingTask,
    setIsAddTaskModalOpen,
    snoozeTask,
  } = useTaskContext();

  const [showMenu, setShowMenu] = useState(false);
  const [showSnoozeSubmenu, setShowSnoozeSubmenu] = useState(false);

  const category = categories.find(c => c.id === task.category);
  const isCompleted = task.status === 'completed';
  const isExpired = task.status === 'expired';
  const isActive = task.status === 'active';

  // Compute timing details dynamically based on exact current time
  const timing = getTaskTimingDetails(task, currentTime);
  const isOngoing = timing.isOngoing;

  const handleEdit = () => {
    setEditingTask(task);
    setIsAddTaskModalOpen(true);
    setShowMenu(false);
  };

  const handleDelete = () => {
    deleteTask(task.id);
    setShowMenu(false);
  };

  const priorityColors = {
    high: 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    low: 'bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  };

  return (
    <motion.div
      id={`task-card-${task.id}`}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`group relative rounded-2xl p-4 sm:p-5 transition-all duration-200 border ${
        isCompleted
          ? 'bg-slate-50/80 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-80'
          : isExpired
          ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
          : isOngoing
          ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700/80 ring-2 ring-indigo-500/20 dark:ring-indigo-500/30 shadow-md shadow-indigo-100/50 dark:shadow-none'
          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow'
      }`}
    >
      {/* Time Conflict banner if any */}
      {isConflicted && (
        <div className="mb-3 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
          <span className="flex items-center gap-1.5 font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{conflictMessage || 'Overlaps with another scheduled task'}</span>
          </span>
          <button
            onClick={handleEdit}
            className="font-bold underline hover:text-amber-900 dark:hover:text-amber-200 ml-2"
          >
            Adjust
          </button>
        </div>
      )}

      <div className="flex items-start gap-3.5">
        {/* Checkbox Complete Button */}
        <div className="pt-0.5">
          <button
            id={`task-checkbox-${task.id}`}
            type="button"
            aria-label={isCompleted ? 'Completed task' : 'Mark task as complete'}
            onClick={() => {
              if (isCompleted || isExpired) {
                reactivateTask(task.id);
              } else {
                completeTask(task.id);
              }
            }}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
              isCompleted
                ? 'bg-emerald-500 text-white shadow-sm ring-2 ring-emerald-300 dark:ring-emerald-700'
                : isExpired
                ? 'border-2 border-rose-400 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/30'
                : isOngoing
                ? 'border-2 border-indigo-600 bg-white dark:bg-slate-800 text-indigo-600 hover:bg-indigo-600 hover:text-white hover:scale-105'
                : 'border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500 dark:hover:border-indigo-400 hover:scale-105'
            }`}
          >
            {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            {isExpired && <RotateCcw className="w-3 h-3" />}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 min-w-0">
              <h3
                className={`text-base font-bold tracking-tight transition-colors truncate ${
                  isCompleted
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : isExpired
                    ? 'text-rose-900 dark:text-rose-300'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {task.title}
              </h3>

              {/* Status Pill */}
              {isOngoing && (
                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Active
                </span>
              )}
              {isActive && !isOngoing && (
                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  Upcoming
                </span>
              )}
            </div>

            {/* Quick Actions & Menu */}
            <div className="flex items-center gap-1.5">
              {isActive && (
                <button
                  id={`quick-complete-btn-${task.id}`}
                  onClick={() => completeTask(task.id)}
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-sm transition-all"
                  title="Mark Complete"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Complete</span>
                </button>
              )}

              <div className="relative">
                <button
                  id={`task-menu-btn-${task.id}`}
                  onClick={() => {
                    setShowMenu(!showMenu);
                    setShowSnoozeSubmenu(false);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Task options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {showMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => {
                        setShowMenu(false);
                        setShowSnoozeSubmenu(false);
                      }}
                    />
                    <div className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-30 text-xs font-medium text-slate-700 dark:text-slate-200">
                      {isActive && (
                        <>
                          <button
                            id={`quick-complete-${task.id}`}
                            onClick={() => {
                              completeTask(task.id);
                              setShowMenu(false);
                            }}
                            className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            Mark Completed
                          </button>
                          <button
                            id={`snooze-toggle-${task.id}`}
                            onClick={() => setShowSnoozeSubmenu(!showSnoozeSubmenu)}
                            className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <span className="flex items-center gap-2">
                              <RotateCcw className="w-3.5 h-3.5 text-indigo-500" />
                              Snooze
                            </span>
                            <span className="text-[10px] text-slate-400">▶</span>
                          </button>

                          {showSnoozeSubmenu && (
                            <div className="bg-slate-50 dark:bg-slate-800/80 px-2 py-1 my-1 border-y border-slate-100 dark:border-slate-800 space-y-1">
                              <button
                                id={`snooze-5-${task.id}`}
                                onClick={() => {
                                  snoozeTask(task.id, 5);
                                  setShowMenu(false);
                                }}
                                className="w-full px-2 py-1 text-left rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px]"
                              >
                                +5 Minutes
                              </button>
                              <button
                                id={`snooze-10-${task.id}`}
                                onClick={() => {
                                  snoozeTask(task.id, 10);
                                  setShowMenu(false);
                                }}
                                className="w-full px-2 py-1 text-left rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px]"
                              >
                                +10 Minutes
                              </button>
                              <button
                                id={`snooze-30-${task.id}`}
                                onClick={() => {
                                  snoozeTask(task.id, 30);
                                  setShowMenu(false);
                                }}
                                className="w-full px-2 py-1 text-left rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px]"
                              >
                                +30 Minutes
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      {(isCompleted || isExpired) && (
                        <button
                          id={`reactivate-task-${task.id}`}
                          onClick={() => {
                            reactivateTask(task.id);
                            setShowMenu(false);
                          }}
                          className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Re-activate Task
                        </button>
                      )}

                      <button
                        id={`edit-task-${task.id}`}
                        onClick={handleEdit}
                        className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                        Edit Task
                      </button>

                      <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />

                      <button
                        id={`delete-task-${task.id}`}
                        onClick={handleDelete}
                        className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Task
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2.5 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Metadata Badges & Live Countdown */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Time / Date */}
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                  isOngoing
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>
                  {formatTimeDisplay(task.startTime, settings.timeFormat)} —{' '}
                  {formatTimeDisplay(task.endTime, settings.timeFormat)}
                </span>
              </div>

              {showDate && (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[11px]">
                  <Calendar className="w-3 h-3" />
                  <span>{task.date}</span>
                </div>
              )}

              {/* Category Tag */}
              {category && (
                <div
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-white shadow-sm"
                  style={{ backgroundColor: category.color }}
                >
                  <CategoryIcon name={category.icon} className="w-3 h-3" />
                  <span>{category.name}</span>
                </div>
              )}

              {/* Priority Badge */}
              <div
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                  priorityColors[task.priority]
                }`}
              >
                {task.priority === 'high' && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
                {task.priority}
              </div>

              {/* Recurring Indicator */}
              {task.repeat !== 'none' && (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 text-[11px] capitalize">
                  <Repeat className="w-3 h-3" />
                  <span>{task.repeat}</span>
                </div>
              )}

              {/* Reminder Indicator */}
              {task.notificationEnabled && task.reminder !== 'none' && (
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] text-slate-500 dark:text-slate-400" title="Reminder Active">
                  <Bell className="w-3 h-3" />
                </div>
              )}
            </div>

            {/* Live Accurate Countdown / Status Text */}
            <div className="ml-auto flex items-center gap-2">
              {isCompleted && task.completedAt && (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  Completed at{' '}
                  {new Date(task.completedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}

              {isExpired && (
                <span className="text-[11px] text-rose-500 dark:text-rose-400 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Expired
                </span>
              )}

              {isActive && isOngoing && (
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {timing.countdownFormatted} remaining
                </span>
              )}

              {isActive && !isOngoing && timing.startsInSeconds > 0 && (
                <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
                  Starts in {timing.shortCountdown}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

