import React from 'react';
import { TaskProvider, useTaskContext } from './context/TaskContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { AddTaskModal } from './components/AddTaskModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { NotificationAlertModal } from './components/NotificationAlertModal';
import { HomeView } from './components/views/HomeView';
import { CalendarView } from './components/views/CalendarView';
import { AllTasksView } from './components/views/AllTasksView';
import { HistoryView } from './components/views/HistoryView';
import { ProductivityView } from './components/views/ProductivityView';
import { SettingsView } from './components/views/SettingsView';

const MainContent: React.FC = () => {
  const { activeTab } = useTaskContext();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Application Header */}
      <Header />

      {/* Floating Smart Notification Alert & Snooze Modal */}
      <NotificationAlertModal />

      {/* Main Screen View Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'calendar' && <CalendarView />}
        {activeTab === 'all-tasks' && <AllTasksView />}
        {activeTab === 'history' && <HistoryView />}
        {activeTab === 'progress' && <ProductivityView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Add / Edit Task Modal */}
      <AddTaskModal />

      {/* Custom Category Manager Modal */}
      <CategoryManagerModal />

      {/* Bottom Navigation Bar */}
      <BottomNav />
    </div>
  );
};

export default function App() {
  return (
    <TaskProvider>
      <MainContent />
    </TaskProvider>
  );
}
