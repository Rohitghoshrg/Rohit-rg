import React from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Flame,
  Award,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import {
  formatDateToISO,
  getTodayDateString,
  parseDateString,
} from '../../utils/dateUtils';
import { CategoryIcon } from '../CategoryIcon';

export const ProductivityView: React.FC = () => {
  const { tasks, categories } = useTaskContext();

  const todayStr = getTodayDateString();

  // All completed, expired, active counts
  const totalCompleted = tasks.filter(t => t.status === 'completed').length;
  const totalExpired = tasks.filter(t => t.status === 'expired').length;
  const totalCompletedOrExpired = totalCompleted + totalExpired;
  const overallRate =
    totalCompletedOrExpired > 0
      ? Math.round((totalCompleted / totalCompletedOrExpired) * 100)
      : 100;

  // Daily (Today) stats
  const todayTasks = tasks.filter(t => t.date === todayStr);
  const todayCompleted = todayTasks.filter(t => t.status === 'completed').length;
  const todayExpired = todayTasks.filter(t => t.status === 'expired').length;

  // Weekly calculations (last 7 days)
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyData: { dayName: string; dateStr: string; completed: number; total: number; pct: number }[] = [];

  const dayTotals: { [dayIndex: number]: { completed: number; total: number } } = {
    0: { completed: 0, total: 0 },
    1: { completed: 0, total: 0 },
    2: { completed: 0, total: 0 },
    3: { completed: 0, total: 0 },
    4: { completed: 0, total: 0 },
    5: { completed: 0, total: 0 },
    6: { completed: 0, total: 0 },
  };

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = formatDateToISO(d);
    const dayTasks = tasks.filter(t => t.date === dateStr);
    const completed = dayTasks.filter(t => t.status === 'completed').length;
    const finished = dayTasks.filter(t => t.status === 'completed' || t.status === 'expired').length;
    const pct = finished > 0 ? Math.round((completed / finished) * 100) : completed > 0 ? 100 : 0;

    weeklyData.push({
      dayName: daysOfWeek[d.getDay()],
      dateStr,
      completed,
      total: dayTasks.length,
      pct,
    });

    dayTotals[d.getDay()].completed += completed;
    dayTotals[d.getDay()].total += finished;
  }

  // Find most productive day
  let bestDayIndex = 1; // Default Monday
  let maxCompletedOnDay = -1;
  Object.keys(dayTotals).forEach(dayKey => {
    const dIdx = parseInt(dayKey);
    if (dayTotals[dIdx].completed > maxCompletedOnDay) {
      maxCompletedOnDay = dayTotals[dIdx].completed;
      bestDayIndex = dIdx;
    }
  });
  const mostProductiveDayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][bestDayIndex];

  // Category usage breakdown
  const categoryCounts: { [catId: string]: number } = {};
  tasks.forEach(t => {
    if (t.status === 'completed') {
      categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
    }
  });

  const categoryBreakdown = categories
    .map(c => ({
      ...c,
      count: categoryCounts[c.id] || 0,
    }))
    .sort((a, b) => b.count - a.count);

  const mostUsedCategory = categoryBreakdown[0];

  return (
    <div id="productivity-view-root" className="space-y-6 pb-12">
      {/* Top Bento Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Completion Rate */}
        <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider">Completion</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-mono font-bold text-slate-900 dark:text-slate-100">
              {overallRate}%
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Overall efficiency
            </p>
          </div>
        </div>

        {/* Tasks Completed */}
        <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider">Completed</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-mono font-bold text-slate-900 dark:text-slate-100">
              {totalCompleted}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {todayCompleted} done today
            </p>
          </div>
        </div>

        {/* Tasks Missed */}
        <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider">Missed</span>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-mono font-bold text-slate-900 dark:text-slate-100">
              {totalExpired}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {todayExpired} missed today
            </p>
          </div>
        </div>

        {/* Most Productive Day */}
        <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider">Peak Day</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">
              {mostProductiveDayName}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Highest output
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Productivity Visual Bento Card */}
      <div className="p-6 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Analytics</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Weekly Productivity
            </h3>
          </div>
          <span className="self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
            Last 7 Days
          </span>
        </div>

        <div className="space-y-4 pt-1">
          {weeklyData.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="w-12 font-bold">{item.dayName}</span>
                <span className="text-slate-400 text-xs">
                  {item.completed} of {item.total} tasks
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{item.pct}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.pct}%` }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 shadow-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Breakdown & Insights Bento 2-Col Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Used Categories */}
        <div className="p-6 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Categories</p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Category Distribution
              </h3>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500">
              <Layers className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-3.5 pt-1">
            {categoryBreakdown.slice(0, 5).map(cat => {
              const pct = totalCompleted > 0 ? Math.round((cat.count / totalCompleted) * 100) : 0;
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <CategoryIcon name={cat.icon} className="w-4 h-4" />
                      <span>{cat.name}</span>
                    </div>
                    <span className="text-slate-500 font-mono font-bold">
                      {cat.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smart Tips & Focus Recommendations */}
        <div className="p-6 sm:p-8 rounded-[2rem] bg-indigo-600 text-white shadow-lg shadow-indigo-200/50 dark:shadow-none space-y-6 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3 text-indigo-100 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-amber-300" />
              Productivity Insights
            </div>
            <h4 className="text-xl font-bold text-white mb-2">
              Keep Up the Rhythm!
            </h4>
            <p className="text-xs text-indigo-100 leading-relaxed">
              Setting reminders 10 to 15 minutes before tasks significantly reduces missed items.
              Your peak completion occurs on <strong>{mostProductiveDayName}</strong>. Keep breaking down larger goals into 30–60 minute focused blocks.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/15 flex items-center justify-between text-xs relative z-10">
            <span className="text-indigo-100 font-medium">Favorite Category:</span>
            <span className="font-bold text-white flex items-center gap-1.5">
              {mostUsedCategory ? mostUsedCategory.name : 'General'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
