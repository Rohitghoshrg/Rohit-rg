import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  Bell,
  Repeat,
  Tag,
  AlertCircle,
  Plus,
  Sparkles,
  Check,
} from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { Priority, ReminderOption, RepeatOption } from '../types';
import {
  getTodayDateString,
  padZero,
  formatDateToISO,
} from '../utils/dateUtils';
import { CategoryIcon } from './CategoryIcon';

const QUICK_PRESETS = [
  { title: 'Study CSE & Code', category: 'cat_study', duration: 60, priority: 'high' as Priority },
  { title: 'Morning Workout & Cardio', category: 'cat_exercise', duration: 45, priority: 'medium' as Priority },
  { title: 'Healthy Lunch Break', category: 'cat_food', duration: 30, priority: 'medium' as Priority },
  { title: 'Deep Work Sprint', category: 'cat_work', duration: 90, priority: 'high' as Priority },
  { title: 'Grocery Shopping', category: 'cat_shopping', duration: 45, priority: 'low' as Priority },
  { title: 'Meditation & Rest', category: 'cat_rest', duration: 20, priority: 'low' as Priority },
];

const DAYS_OF_WEEK = [
  { id: 1, label: 'M' },
  { id: 2, label: 'T' },
  { id: 3, label: 'W' },
  { id: 4, label: 'T' },
  { id: 5, label: 'F' },
  { id: 6, label: 'S' },
  { id: 0, label: 'S' },
];

export const AddTaskModal: React.FC = () => {
  const {
    isAddTaskModalOpen,
    setIsAddTaskModalOpen,
    editingTask,
    setEditingTask,
    addTask,
    updateTask,
    categories,
    selectedCalendarDate,
    setIsCategoryModalOpen,
    settings,
  } = useTaskContext();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState('cat_study');
  const [priority, setPriority] = useState<Priority>('medium');
  const [reminder, setReminder] = useState<ReminderOption>(settings.defaultReminder || '10m');
  const [customReminderMins, setCustomReminderMins] = useState(20);
  const [repeat, setRepeat] = useState<RepeatOption>('none');
  const [customDays, setCustomDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize or reset form when modal opens
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setDate(editingTask.date);
      setStartTime(editingTask.startTime);
      setEndTime(editingTask.endTime);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setReminder(editingTask.reminder);
      setCustomReminderMins(editingTask.customReminderMinutes || 20);
      setRepeat(editingTask.repeat);
      setCustomDays(editingTask.repeatCustomDays || [1, 2, 3, 4, 5]);
      setNotificationEnabled(editingTask.notificationEnabled);
      setError(null);
    } else if (isAddTaskModalOpen) {
      // Default to next nearest hour
      const now = new Date();
      const nextHour = (now.getHours() + 1) % 24;
      const endHour = (nextHour + 1) % 24;

      setTitle('');
      setDescription('');
      setDate(selectedCalendarDate || getTodayDateString());
      setStartTime(`${padZero(nextHour)}:00`);
      setEndTime(`${padZero(endHour)}:00`);
      setCategory(categories[0]?.id || 'cat_study');
      setPriority('medium');
      setReminder(settings.defaultReminder || '10m');
      setCustomReminderMins(20);
      setRepeat('none');
      setCustomDays([1, 2, 3, 4, 5]);
      setNotificationEnabled(true);
      setError(null);
    }
  }, [editingTask, isAddTaskModalOpen, selectedCalendarDate, categories, settings.defaultReminder]);

  if (!isAddTaskModalOpen) return null;

  const handleClose = () => {
    setIsAddTaskModalOpen(false);
    setEditingTask(null);
    setError(null);
  };

  const handleApplyPreset = (preset: typeof QUICK_PRESETS[0]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setPriority(preset.priority);

    // Auto set end time
    const [h, m] = startTime.split(':').map(Number);
    const startMins = h * 60 + m;
    const endTotalMins = (startMins + preset.duration) % 1440;
    const endH = Math.floor(endTotalMins / 60);
    const endM = endTotalMins % 60;
    setEndTime(`${padZero(endH)}:${padZero(endM)}`);
  };

  const handleDurationHelper = (minutes: number) => {
    const [h, m] = startTime.split(':').map(Number);
    const startMins = h * 60 + m;
    const endTotalMins = (startMins + minutes) % 1440;
    const endH = Math.floor(endTotalMins / 60);
    const endM = endTotalMins % 60;
    setEndTime(`${padZero(endH)}:${padZero(endM)}`);
  };

  const toggleCustomDay = (dayId: number) => {
    setCustomDays(prev =>
      prev.includes(dayId) ? prev.filter(d => d !== dayId) : [...prev, dayId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Task name is required.');
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        date,
        startTime,
        endTime,
        category,
        priority,
        reminder,
        customReminderMinutes: reminder === 'custom' ? customReminderMins : undefined,
        repeat,
        repeatCustomDays: repeat === 'custom' ? customDays : undefined,
        notificationEnabled,
      });
    } else {
      addTask({
        title: title.trim(),
        description: description.trim() || undefined,
        date,
        startTime,
        endTime,
        category,
        priority,
        reminder,
        customReminderMinutes: reminder === 'custom' ? customReminderMins : undefined,
        repeat,
        repeatCustomDays: repeat === 'custom' ? customDays : undefined,
        notificationEnabled,
      });
    }

    handleClose();
  };

  return (
    <div
      id="add-task-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {editingTask ? 'Edit Task' : 'Add New Task'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set date, time, reminder and schedule
            </p>
          </div>
          <button
            id="close-add-task-modal"
            onClick={handleClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 p-3 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 rounded-xl border border-rose-200 dark:border-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Presets (Only on Add) */}
          {!editingTask && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Quick Presets
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar">
                {QUICK_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 transition-all"
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Task Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Task Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title-input"
              type="text"
              required
              placeholder="e.g. Study CSE Algorithm Notes"
              value={title}
              onChange={e => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Description <span className="text-slate-400 lowercase font-normal">(optional)</span>
            </label>
            <textarea
              id="task-desc-input"
              rows={2}
              placeholder="Add key notes, links, or task goals..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all resize-none"
            />
          </div>

          {/* Date & Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Date */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                Date
              </label>
              <input
                id="task-date-input"
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Start Time */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Start Time
              </label>
              <input
                id="task-start-time-input"
                type="time"
                required
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* End Time */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                End Time
              </label>
              <input
                id="task-end-time-input"
                type="time"
                required
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Duration Quick Helpers */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium">Duration quick set:</span>
            {[15, 30, 45, 60, 90].map(mins => (
              <button
                key={mins}
                type="button"
                onClick={() => handleDurationHelper(mins)}
                className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold transition-colors"
              >
                +{mins}m
              </button>
            ))}
          </div>

          {/* Category Picker */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                Category
              </label>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Custom Category
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map(cat => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'ring-2 ring-indigo-500 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                    style={{
                      backgroundColor: isSelected ? cat.color : undefined,
                      borderColor: isSelected ? cat.color : undefined,
                    }}
                  >
                    <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                    <span>{cat.name}</span>
                    {isSelected && <Check className="w-3 h-3 ml-0.5 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as Priority[]).map(p => {
                const isSelected = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                      isSelected
                        ? p === 'high'
                          ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                          : p === 'medium'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                          : 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reminder & Notifications */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Reminder & Alerts
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="task-notif-toggle"
                  type="checkbox"
                  checked={notificationEnabled}
                  onChange={e => setNotificationEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {notificationEnabled && (
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Notify me:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
                  {[
                    { id: 'at_time', label: 'At task time' },
                    { id: '5m', label: '5 mins before' },
                    { id: '10m', label: '10 mins before' },
                    { id: '15m', label: '15 mins before' },
                    { id: '30m', label: '30 mins before' },
                    { id: '1h', label: '1 hour before' },
                    { id: 'custom', label: 'Custom' },
                    { id: 'none', label: 'No reminder' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setReminder(opt.id as ReminderOption)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border text-center transition-all ${
                        reminder === opt.id
                          ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {reminder === 'custom' && (
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="number"
                      min={1}
                      max={1440}
                      value={customReminderMins}
                      onChange={e => setCustomReminderMins(Math.max(1, parseInt(e.target.value) || 10))}
                      className="w-24 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                    <span className="text-xs text-slate-600 dark:text-slate-400">minutes before start</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Recurring / Repeat */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-purple-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Repeat Task
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs">
              {[
                { id: 'none', label: "Don't Repeat" },
                { id: 'daily', label: 'Every Day' },
                { id: 'weekly', label: 'Every Week' },
                { id: 'monthly', label: 'Every Month' },
                { id: 'custom', label: 'Custom' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRepeat(opt.id as RepeatOption)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border text-center transition-all ${
                    repeat === opt.id
                      ? 'bg-purple-600 text-white border-purple-600 font-semibold shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {repeat === 'custom' && (
              <div className="pt-2">
                <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Repeat on days:
                </span>
                <div className="flex gap-1.5">
                  {DAYS_OF_WEEK.map(d => {
                    const isSelected = customDays.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleCustomDay(d.id)}
                        className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            id="save-task-btn"
            type="button"
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            {editingTask ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
