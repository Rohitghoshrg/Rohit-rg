import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Clock, CheckCircle2, X, Play, RotateCcw, AlertTriangle } from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { formatTimeDisplay } from '../utils/dateUtils';
import { CategoryIcon } from './CategoryIcon';

export const NotificationAlertModal: React.FC = () => {
  const {
    activeAlerts,
    dismissAlert,
    dismissAllAlerts,
    snoozeTask,
    completeTask,
    categories,
    settings,
  } = useTaskContext();

  if (activeAlerts.length === 0) return null;

  return (
    <div
      id="notification-alerts-container"
      className="fixed top-4 inset-x-4 md:inset-x-auto md:right-6 md:w-96 z-50 flex flex-col gap-3 pointer-events-none"
    >
      <AnimatePresence>
        {activeAlerts.map(alert => {
          const task = alert.task;
          const category = categories.find(c => c.id === task.category);
          const isStartAlert = alert.type === 'start';
          const isExpiredAlert = alert.type === 'expired';

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto rounded-2xl p-4.5 shadow-2xl border backdrop-blur-xl ${
                isExpiredAlert
                  ? 'bg-rose-50/95 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800/60 text-rose-950 dark:text-rose-100'
                  : isStartAlert
                  ? 'bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-100'
                  : 'bg-indigo-50/95 dark:bg-indigo-950/90 border-indigo-200 dark:border-indigo-800/60 text-indigo-950 dark:text-indigo-100'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-sm ${
                      isExpiredAlert
                        ? 'bg-rose-500 text-white animate-pulse'
                        : isStartAlert
                        ? 'bg-emerald-500 text-white animate-bounce'
                        : 'bg-indigo-600 text-white animate-pulse'
                    }`}
                  >
                    {isExpiredAlert ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <Bell className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider opacity-75 block">
                      {isExpiredAlert ? 'Task Expired' : isStartAlert ? "It's Time!" : 'Upcoming Reminder'}
                    </span>
                    <h4 className="text-base font-bold leading-snug line-clamp-1">
                      {task.title}
                    </h4>
                  </div>
                </div>

                <button
                  id={`dismiss-alert-${alert.id}`}
                  onClick={() => dismissAlert(alert.id)}
                  className="p-1 rounded-lg text-slate-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  aria-label="Dismiss alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Task Details */}
              <div className="my-2.5 px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-black/5 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {formatTimeDisplay(task.startTime, settings.timeFormat)} – {formatTimeDisplay(task.endTime, settings.timeFormat)}
                  </span>
                  {category && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[11px] font-semibold text-white flex items-center gap-1"
                      style={{ backgroundColor: category.color }}
                    >
                      <CategoryIcon name={category.icon} className="w-3 h-3" />
                      {category.name}
                    </span>
                  )}
                </div>
                {task.description && (
                  <p className="line-clamp-2 text-slate-600 dark:text-slate-300 text-[11px]">
                    {task.description}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!isExpiredAlert && (
                  <>
                    <button
                      id={`complete-alert-${alert.id}`}
                      onClick={() => {
                        completeTask(task.id);
                        dismissAlert(alert.id);
                      }}
                      className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Done
                    </button>

                    <button
                      id={`snooze-10-${alert.id}`}
                      onClick={() => snoozeTask(task.id, 10)}
                      className="py-1.5 px-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-medium text-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition-all"
                    >
                      <RotateCcw className="w-3 h-3" />
                      +10m
                    </button>

                    <button
                      id={`snooze-30-${alert.id}`}
                      onClick={() => snoozeTask(task.id, 30)}
                      className="py-1.5 px-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-medium text-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition-all"
                    >
                      <RotateCcw className="w-3 h-3" />
                      +30m
                    </button>
                  </>
                )}

                {isExpiredAlert && (
                  <button
                    id={`dismiss-expired-${alert.id}`}
                    onClick={() => dismissAlert(alert.id)}
                    className="w-full py-1.5 px-3 rounded-xl bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    Understood (Moved to History)
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {activeAlerts.length > 2 && (
        <button
          id="dismiss-all-alerts-btn"
          onClick={dismissAllAlerts}
          className="pointer-events-auto self-end text-xs font-semibold px-3 py-1 bg-slate-900/80 text-white rounded-full backdrop-blur-md hover:bg-slate-900 transition-colors shadow"
        >
          Dismiss All ({activeAlerts.length})
        </button>
      )}
    </div>
  );
};
