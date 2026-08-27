import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import { TaskCard } from '../TaskCard';
import {
  formatDateToISO,
  getTodayDateString,
  padZero,
  parseDateString,
} from '../../utils/dateUtils';

export const CalendarView: React.FC = () => {
  const {
    tasks,
    selectedCalendarDate,
    setSelectedCalendarDate,
    setIsAddTaskModalOpen,
  } = useTaskContext();

  const [currentMonthDate, setCurrentMonthDate] = useState(() => {
    return parseDateString(selectedCalendarDate || getTodayDateString());
  });

  const todayStr = getTodayDateString();

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentMonthDate(today);
    setSelectedCalendarDate(todayStr);
  };

  // Generate calendar grid
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const totalDaysInPrevMonth = new Date(year, month, 0).getDate();

  // Calendar cells
  const calendarCells: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

  // Prev month padding
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const day = totalDaysInPrevMonth - i;
    const prevMonthDate = new Date(year, month - 1, day);
    calendarCells.push({
      dateStr: formatDateToISO(prevMonthDate),
      dayNum: day,
      isCurrentMonth: false,
    });
  }

  // Current month days
  for (let day = 1; day <= totalDaysInMonth; day++) {
    const date = new Date(year, month, day);
    calendarCells.push({
      dateStr: formatDateToISO(date),
      dayNum: day,
      isCurrentMonth: true,
    });
  }

  // Next month padding to fill 35 or 42 grid
  const remainingCells = 42 - calendarCells.length;
  for (let day = 1; day <= remainingCells; day++) {
    const nextMonthDate = new Date(year, month + 1, day);
    calendarCells.push({
      dateStr: formatDateToISO(nextMonthDate),
      dayNum: day,
      isCurrentMonth: false,
    });
  }

  // Tasks for the selected date
  const selectedDateTasks = tasks
    .filter(t => t.date === selectedCalendarDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const selectedDateObj = parseDateString(selectedCalendarDate);
  const formattedSelectedDate = selectedDateObj.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div id="calendar-view-root" className="space-y-6 pb-12">
      {/* Calendar Header & Controls Bento Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/50">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Calendar View</p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {monthNames[month]} {year}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={handleToday}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
            >
              Today
            </button>
            <button
              onClick={handlePrevMonth}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Row */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 py-1">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Calendar Grid Cells */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {calendarCells.map(cell => {
            const isSelected = cell.dateStr === selectedCalendarDate;
            const isToday = cell.dateStr === todayStr;
            const dayTasks = tasks.filter(t => t.date === cell.dateStr);
            const hasTasks = dayTasks.length > 0;

            return (
              <button
                key={cell.dateStr}
                onClick={() => setSelectedCalendarDate(cell.dateStr)}
                className={`relative min-h-[56px] sm:min-h-[68px] p-2 rounded-2xl flex flex-col items-center justify-between transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-200/50 dark:shadow-none scale-105 z-10'
                    : isToday
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800/80'
                    : cell.isCurrentMonth
                    ? 'hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200 bg-slate-50/50 dark:bg-slate-800/30'
                    : 'text-slate-300 dark:text-slate-600 opacity-40'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold">{cell.dayNum}</span>

                {/* Indicator Dots */}
                {hasTasks && (
                  <div className="flex items-center gap-1 mt-1">
                    {dayTasks.slice(0, 3).map((t, idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : t.status === 'completed'
                            ? 'bg-emerald-500'
                            : t.status === 'expired'
                            ? 'bg-rose-400'
                            : 'bg-indigo-500'
                        }`}
                      />
                    ))}
                    {dayTasks.length > 3 && (
                      <span
                        className={`text-[9px] font-bold ${
                          isSelected ? 'text-white' : 'text-slate-400'
                        }`}
                      >
                        +
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Task List Section */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Scheduled Tasks</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {formattedSelectedDate}
            </h3>
          </div>

          <button
            onClick={() => setIsAddTaskModalOpen(true)}
            className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Add for this Date
          </button>
        </div>

        {selectedDateTasks.length > 0 ? (
          <div className="space-y-3 pt-2">
            {selectedDateTasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl p-10 bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-200/80 dark:border-slate-800 text-center flex flex-col items-center justify-center my-2">
            <Clock className="w-8 h-8 text-slate-400 mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No tasks scheduled for this day
            </p>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Tap below to schedule a task or reminder on {formattedSelectedDate}.
            </p>
            <button
              onClick={() => setIsAddTaskModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              Schedule Task
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
