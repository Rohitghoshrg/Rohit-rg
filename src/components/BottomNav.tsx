import React from 'react';
import {
  Home,
  Calendar,
  ListTodo,
  History,
  BarChart3,
  Settings,
  Plus,
} from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { ActiveTab } from '../types';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, setIsAddTaskModalOpen } = useTaskContext();

  const leftNavItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'all-tasks', label: 'Tasks', icon: ListTodo },
  ];

  const rightNavItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'history', label: 'History', icon: History },
    { id: 'progress', label: 'Stats', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      id="bottom-navigation-bar"
      className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-100 dark:border-slate-800 transition-colors shadow-lg"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-2 flex items-center justify-between relative">
        {/* Left Nav Items */}
        <div className="flex items-center gap-2 sm:gap-6">
          {leftNavItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[9px] font-bold uppercase tracking-widest mt-1">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered Elevated Add Button */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-5">
          <button
            id="floating-add-task-btn"
            onClick={() => setIsAddTaskModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white w-14 h-14 rounded-2xl shadow-xl shadow-indigo-300/50 dark:shadow-indigo-950/60 flex items-center justify-center border-4 border-white dark:border-slate-950 active:scale-95 transition-all group"
            title="Add New Task"
            aria-label="Add New Task"
          >
            <Plus className="w-6 h-6 stroke-[3] group-hover:rotate-90 transition-transform duration-200" />
          </button>
        </div>

        {/* Right Nav Items */}
        <div className="flex items-center gap-2 sm:gap-6">
          {rightNavItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[9px] font-bold uppercase tracking-widest mt-1">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
