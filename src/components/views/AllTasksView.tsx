import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Calendar,
  Tag,
  ListTodo,
  CheckCircle2,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import { Priority, Task } from '../../types';
import { TaskCard } from '../TaskCard';
import {
  formatDateToISO,
  getTodayDateString,
  parseDateString,
} from '../../utils/dateUtils';
import { CategoryIcon } from '../CategoryIcon';

type FilterTab = 'all' | 'today' | 'tomorrow' | 'this_week' | 'upcoming' | 'completed' | 'expired';

export const AllTasksView: React.FC = () => {
  const {
    tasks,
    categories,
    searchQuery,
    setSearchQuery,
    setIsAddTaskModalOpen,
  } = useTaskContext();

  const [activeFilterTab, setActiveFilterTab] = useState<FilterTab>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'time' | 'priority' | 'category' | 'title'>('time');
  const [sortAsc, setSortAsc] = useState(true);

  const todayStr = getTodayDateString();

  // Tomorrow calculation
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = formatDateToISO(tomorrowObj);

  // End of week calculation
  const endOfWeekObj = new Date();
  endOfWeekObj.setDate(endOfWeekObj.getDate() + (7 - endOfWeekObj.getDay()));
  const endOfWeekStr = formatDateToISO(endOfWeekObj);

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    // 1. Search Query Match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const catObj = categories.find(c => c.id === task.category);
      const catName = catObj ? catObj.name.toLowerCase() : '';
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = (task.description || '').toLowerCase().includes(q);
      const matchCat = catName.includes(q);
      const matchDate = task.date.includes(q);
      if (!matchTitle && !matchDesc && !matchCat && !matchDate) {
        return false;
      }
    }

    // 2. Tab Filter
    if (activeFilterTab === 'today') {
      if (task.date !== todayStr) return false;
    } else if (activeFilterTab === 'tomorrow') {
      if (task.date !== tomorrowStr) return false;
    } else if (activeFilterTab === 'this_week') {
      if (task.date < todayStr || task.date > endOfWeekStr) return false;
    } else if (activeFilterTab === 'upcoming') {
      if (task.date < todayStr || task.status !== 'active') return false;
    } else if (activeFilterTab === 'completed') {
      if (task.status !== 'completed') return false;
    } else if (activeFilterTab === 'expired') {
      if (task.status !== 'expired') return false;
    }

    // 3. Category Filter
    if (selectedCategory !== 'all' && task.category !== selectedCategory) {
      return false;
    }

    // 4. Priority Filter
    if (selectedPriority !== 'all' && task.priority !== selectedPriority) {
      return false;
    }

    return true;
  });

  // Sort Tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'time') {
      cmp = `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
    } else if (sortBy === 'priority') {
      const weight = { high: 3, medium: 2, low: 1 };
      cmp = (weight[b.priority] || 0) - (weight[a.priority] || 0);
    } else if (sortBy === 'category') {
      cmp = (a.category || '').localeCompare(b.category || '');
    } else if (sortBy === 'title') {
      cmp = a.title.localeCompare(b.title);
    }
    return sortAsc ? cmp : -cmp;
  });

  const filterTabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All Tasks', count: tasks.length },
    { id: 'today', label: 'Today', count: tasks.filter(t => t.date === todayStr).length },
    { id: 'tomorrow', label: 'Tomorrow', count: tasks.filter(t => t.date === tomorrowStr).length },
    {
      id: 'upcoming',
      label: 'Upcoming',
      count: tasks.filter(t => t.date >= todayStr && t.status === 'active').length,
    },
    { id: 'completed', label: 'Completed', count: tasks.filter(t => t.status === 'completed').length },
    { id: 'expired', label: 'Expired', count: tasks.filter(t => t.status === 'expired').length },
  ];

  return (
    <div id="all-tasks-view-root" className="space-y-6 pb-12">
      {/* Bento Filter & Search Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/50">
              <ListTodo className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Task Directory</p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                All Scheduled Tasks
              </h2>
            </div>
          </div>

          <button
            onClick={() => setIsAddTaskModalOpen(true)}
            className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Add New Task
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="tasks-search-input"
            type="text"
            placeholder="Search by task name, category, notes, or date..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-16 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-sm"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Tabs Scroller */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {filterTabs.map(tab => {
            const isSelected = activeFilterTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilterTab(tab.id)}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200/50 dark:shadow-none'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter & Sort Controls */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter */}
            <select
              id="category-filter-select"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium focus:outline-none shadow-sm"
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Priority Filter */}
            <select
              id="priority-filter-select"
              value={selectedPriority}
              onChange={e => setSelectedPriority(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium focus:outline-none shadow-sm"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          {/* Sort Controls */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-slate-400 font-medium">Sort by:</span>
            <select
              id="sort-by-select"
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium focus:outline-none shadow-sm"
            >
              <option value="time">Date & Time</option>
              <option value="priority">Priority</option>
              <option value="category">Category</option>
              <option value="title">Name</option>
            </select>

            <button
              onClick={() => setSortAsc(!sortAsc)}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 shadow-sm"
              title={`Sort ${sortAsc ? 'Ascending' : 'Descending'}`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {sortedTasks.length > 0 ? (
          <AnimatePresence>
            {sortedTasks.map(task => (
              <TaskCard key={task.id} task={task} showDate />
            ))}
          </AnimatePresence>
        ) : (
          <div className="rounded-[2rem] p-10 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center flex flex-col items-center justify-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
              <ListTodo className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
              No matching tasks found
            </h4>
            <p className="text-xs text-slate-400 max-w-xs mt-1 mb-4">
              Try adjusting your search query, filter tabs, or schedule a new task.
            </p>
            <button
              onClick={() => setIsAddTaskModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              Add Task
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
