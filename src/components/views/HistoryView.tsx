import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  History,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Calendar,
  Clock,
  Trash2,
  Filter,
} from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import { Task } from '../../types';
import { TaskCard } from '../TaskCard';
import {
  formatDateToISO,
  getTodayDateString,
  parseDateString,
} from '../../utils/dateUtils';

export const HistoryView: React.FC = () => {
  const { tasks } = useTaskContext();
  const [filterType, setFilterType] = useState<'all' | 'completed' | 'expired'>('all');

  const todayStr = getTodayDateString();

  const yesterdayObj = new Date();
  yesterdayObj.setDate(yesterdayObj.getDate() - 1);
  const yesterdayStr = formatDateToISO(yesterdayObj);

  // Filter only completed and expired tasks
  const historyTasks = tasks.filter(t => {
    if (t.status === 'active' || t.status === 'cancelled') return false;
    if (filterType === 'completed' && t.status !== 'completed') return false;
    if (filterType === 'expired' && t.status !== 'expired') return false;
    return true;
  });

  // Group by date
  const groups: { [key: string]: Task[] } = {};
  historyTasks.forEach(task => {
    const key = task.date;
    if (!groups[key]) groups[key] = [];
    groups[key].push(task);
  });

  // Sort dates descending
  const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

  const totalCompleted = tasks.filter(t => t.status === 'completed').length;
  const totalExpired = tasks.filter(t => t.status === 'expired').length;

  const getDateHeaderLabel = (dateStr: string) => {
    if (dateStr === todayStr) return 'Today';
    if (dateStr === yesterdayStr) return 'Yesterday';
    const d = parseDateString(dateStr);
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div id="history-view-root" className="space-y-6 pb-12">
      {/* Bento Header Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/50">
            <History className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Activity Archive</p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Task History & Records
            </h2>
          </div>
        </div>

        {/* Quick Filter Chips */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
              filterType === 'all'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
            }`}
          >
            All ({historyTasks.length})
          </button>
          <button
            onClick={() => setFilterType('completed')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
              filterType === 'completed'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-200/50 dark:shadow-none'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Done ({totalCompleted})
          </button>
          <button
            onClick={() => setFilterType('expired')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
              filterType === 'expired'
                ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-200/50 dark:shadow-none'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            Expired ({totalExpired})
          </button>
        </div>
      </div>

      {/* Grouped Day Lists */}
      {sortedDates.length > 0 ? (
        <div className="space-y-6">
          {sortedDates.map(dateKey => {
            const dateTasks = groups[dateKey];
            return (
              <div key={dateKey} className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-7 border border-slate-100 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {getDateHeaderLabel(dateKey)}
                    </h3>
                  </div>
                  <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full text-slate-600 dark:text-slate-300">
                    {dateTasks.length} {dateTasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                <div className="space-y-3 pt-1">
                  <AnimatePresence>
                    {dateTasks.map(task => (
                      <TaskCard key={task.id} task={task} isHistoryView />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[2rem] p-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
            <History className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
            No history records yet
          </h4>
          <p className="text-xs text-slate-400 max-w-xs mt-1">
            As you complete tasks or as tasks expire, they will automatically be preserved here.
          </p>
        </div>
      )}
    </div>
  );
};
