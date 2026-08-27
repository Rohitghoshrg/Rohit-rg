import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Settings,
  Bell,
  Volume2,
  Moon,
  Sun,
  Laptop,
  Download,
  Upload,
  Trash2,
  User,
  Shield,
  Clock,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Camera,
  Image as ImageIcon,
  Check,
  X,
} from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import { ReminderOption, SoundType } from '../../types';

// Preset avatar photos for quick selection
const AVATAR_PRESETS = [
  { id: '1', name: 'Professional', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
  { id: '2', name: 'Developer', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80' },
  { id: '3', name: 'Creative', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80' },
  { id: '4', name: 'Focus', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' },
  { id: '5', name: 'Minimalist', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80' },
  { id: '6', name: 'Tech', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80' },
];

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    profile,
    updateProfile,
    tasks,
    testNotificationSound,
    notificationPermission,
    requestPermission,
    exportTasksJSON,
    exportTasksCSV,
    importTasksJSON,
    resetAllData,
    triggerManualAlertTest,
  } = useTaskContext();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(profile.name);
  const [profileEmail, setProfileEmail] = useState(profile.email);
  const [profileAvatar, setProfileAvatar] = useState(profile.avatarUrl || '');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [avatarUploadSuccess, setAvatarUploadSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalCompleted = tasks.filter(t => t.status === 'completed').length;
  const totalExpired = tasks.filter(t => t.status === 'expired').length;
  const totalAll = totalCompleted + totalExpired;
  const rate = totalAll > 0 ? Math.round((totalCompleted / totalAll) * 100) : 100;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: profileName.trim() || 'RG',
      email: profileEmail.trim() || 'rg@example.com',
      avatarUrl: profileAvatar,
    });
    setIsEditingProfile(false);
    setAvatarUploadSuccess('Profile updated successfully!');
    setTimeout(() => setAvatarUploadSuccess(null), 3000);
  };

  // Handle uploading image from device file explorer / gallery
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (max 4MB for localStorage safety)
    if (file.size > 4 * 1024 * 1024) {
      alert('Please choose an image smaller than 4MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setProfileAvatar(result);
        // Automatically save immediately if not in full edit form, or keep in state
        updateProfile({ avatarUrl: result });
        setAvatarUploadSuccess('Custom photo uploaded & applied!');
        setTimeout(() => setAvatarUploadSuccess(null), 3500);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (customUrlInput.trim()) {
      setProfileAvatar(customUrlInput.trim());
      updateProfile({ avatarUrl: customUrlInput.trim() });
      setCustomUrlInput('');
      setAvatarUploadSuccess('Avatar URL updated!');
      setTimeout(() => setAvatarUploadSuccess(null), 3500);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      const success = importTasksJSON(content);
      if (success) {
        setImportStatus('Backup restored successfully!');
      } else {
        setImportStatus('Failed to parse backup file. Ensure valid JSON.');
      }
      setTimeout(() => setImportStatus(null), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div id="settings-view-root" className="space-y-6 pb-12">
      {/* Hidden File Input for Image Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarFileChange}
        className="hidden"
        id="profile-avatar-file-input"
      />

      {/* Success Banner if photo updated */}
      {avatarUploadSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between shadow-sm"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{avatarUploadSuccess}</span>
          </span>
          <button onClick={() => setAvatarUploadSuccess(null)}>
            <X className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </button>
        </motion.div>
      )}

      {/* 1. Profile Bento Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Avatar with click-to-change camera overlay */}
            <div className="relative group shrink-0">
              <img
                src={profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                alt={profile.name}
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-indigo-500/40 shadow-md transition-all group-hover:brightness-90"
                referrerPolicy="no-referrer"
              />
              <button
                id="change-avatar-overlay-btn"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-2xl bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-[2px]"
                title="Click to upload your image"
                aria-label="Upload custom profile image"
              >
                <Camera className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] font-bold">Upload</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="sm:hidden absolute -bottom-1 -right-1 p-1.5 rounded-full bg-indigo-600 text-white shadow-md border-2 border-white dark:border-slate-900"
                title="Upload Photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {profile.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                  {profile.isGuest ? 'Personal Mode' : 'Signed In'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{profile.email}</p>
              
              <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>{totalCompleted} Completed</span>
                <span className="opacity-40">•</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{rate}% Efficiency</span>
              </div>
            </div>
          </div>

          {/* Action buttons: Upload Photo & Edit Profile */}
          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <button
              id="settings-upload-photo-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 text-xs font-bold transition-all border border-indigo-200/60 dark:border-indigo-800/60 flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>

            <button
              id="settings-edit-profile-btn"
              onClick={() => {
                setProfileAvatar(profile.avatarUrl || '');
                setIsEditingProfile(!isEditingProfile);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors border border-slate-200/80 dark:border-slate-700"
            >
              {isEditingProfile ? 'Close' : 'Edit Details'}
            </button>
          </div>
        </div>

        {/* Profile Edit and Photo Chooser Section */}
        {isEditingProfile && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-6"
          >
            {/* 1. Photo Chooser & Presets */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                Select Profile Photo
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {AVATAR_PRESETS.map((preset) => {
                  const isSelected = profileAvatar === preset.url;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setProfileAvatar(preset.url);
                        updateProfile({ avatarUrl: preset.url });
                      }}
                      className={`relative rounded-2xl overflow-hidden aspect-square border-2 transition-all group ${
                        isSelected
                          ? 'border-indigo-600 ring-2 ring-indigo-500/30 scale-105 shadow-md'
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-indigo-600/30 flex items-center justify-center">
                          <div className="p-1 rounded-full bg-indigo-600 text-white">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        </div>
                      )}
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[9px] font-bold text-white text-center py-0.5 truncate px-1">
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Upload Custom Image OR URL Bar */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center gap-2 transition-all hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30"
                >
                  <Camera className="w-4 h-4 text-indigo-500" />
                  <span>Choose Image File From Device</span>
                </button>

                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Or paste direct image URL..."
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustomUrl}
                    disabled={!customUrlInput.trim()}
                    className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    Apply URL
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Name & Email Form */}
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Display Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={e => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={e => setProfileEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </div>

      {/* 2. Notification Preferences Bento Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-100 dark:border-amber-900/50">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Alert Center</p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Notification & Reminder Alerts
              </h3>
            </div>
          </div>

          <button
            onClick={triggerManualAlertTest}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1.5 border border-indigo-100 dark:border-indigo-900/40 shadow-sm"
          >
            <Play className="w-3.5 h-3.5" />
            Simulate Alert
          </button>
        </div>

        {/* Browser Permission Status */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                notificationPermission === 'granted'
                  ? 'bg-emerald-500'
                  : notificationPermission === 'denied'
                  ? 'bg-rose-500'
                  : 'bg-amber-500 animate-pulse'
              }`}
            />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Browser Notification Permission:
              </span>{' '}
              <span className="capitalize font-semibold text-slate-600 dark:text-slate-400">
                {notificationPermission}
              </span>
            </div>
          </div>

          {notificationPermission !== 'granted' && (
            <button
              onClick={requestPermission}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-all shadow-sm"
            >
              Request Access
            </button>
          )}
        </div>

        {/* Toggles */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {/* Task Reminder Alert */}
          <div className="py-3.5 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                Task Upcoming Reminders
              </span>
              <span className="text-slate-400">
                Trigger alert before scheduled task start time
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.taskReminderEnabled}
              onChange={e => updateSettings({ taskReminderEnabled: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          {/* Task Start Alert */}
          <div className="py-3.5 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                Task Start Alert
              </span>
              <span className="text-slate-400">
                "📚 It's time! [Task] starts now."
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.taskStartAlertEnabled}
              onChange={e => updateSettings({ taskStartAlertEnabled: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          {/* Missed Task Alert */}
          <div className="py-3.5 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                Missed / Expired Task Alert
              </span>
              <span className="text-slate-400">
                Notify when end time passes without completion
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.missedTaskAlertEnabled}
              onChange={e => updateSettings({ missedTaskAlertEnabled: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          {/* Auto Expire Tasks */}
          <div className="py-3.5 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                Automatic Task Expiration
              </span>
              <span className="text-slate-400">
                Automatically move past tasks from Active to History
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.autoExpireTasks}
              onChange={e => updateSettings({ autoExpireTasks: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          {/* Sound & Vibration */}
          <div className="py-3.5 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                Haptic Vibration
              </span>
              <span className="text-slate-400">Vibrate supported devices on alerts</span>
            </div>
            <input
              type="checkbox"
              checked={settings.vibration}
              onChange={e => updateSettings({ vibration: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Sound Selection & Preview */}
        <div className="space-y-2 pt-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Notification Chime Sound
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
            {(['chime', 'bell', 'digital', 'zen', 'gentle', 'mute'] as SoundType[]).map(s => {
              const isSelected = settings.sound === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    updateSettings({ sound: s });
                    testNotificationSound(s);
                  }}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold capitalize transition-all border flex flex-col items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{s}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Appearance & Formatting Bento Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Preferences</p>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Appearance & Formatting
          </h3>
        </div>

        {/* Theme Options */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Theme Style & Color Mode
            </label>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 capitalize">
              Current: {settings.theme === 'light' ? 'White (Light)' : settings.theme === 'dark' ? 'Dark' : 'System Auto'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'light',
                label: 'White (Light)',
                desc: 'Clean bright layout with crisp white cards',
                icon: Sun,
                accent: 'text-amber-500',
              },
              {
                id: 'dark',
                label: 'Dark Theme',
                desc: 'Deep slate dark canvas, ideal for evening focus',
                icon: Moon,
                accent: 'text-indigo-400',
              },
              {
                id: 'system',
                label: 'System Auto',
                desc: 'Match your device system appearance',
                icon: Laptop,
                accent: 'text-slate-400',
              },
            ].map(thm => {
              const isSelected = settings.theme === thm.id;
              const Icon = thm.icon;
              return (
                <button
                  key={thm.id}
                  id={`settings-theme-${thm.id}-btn`}
                  onClick={() => updateSettings({ theme: thm.id as any })}
                  className={`p-4 rounded-2xl text-left border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200/50 dark:shadow-none ring-2 ring-indigo-400/30'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div
                      className={`p-2 rounded-xl ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 ' + thm.accent
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {isSelected && (
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <h4 className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
                      {thm.label}
                    </h4>
                    <p className={`text-[11px] mt-0.5 leading-tight ${isSelected ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {thm.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Format */}
        <div className="pt-2 flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-200 block">
              Time Format
            </span>
            <span className="text-slate-400">Choose between 12-hour AM/PM or 24-hour military format</span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => updateSettings({ timeFormat: '12h' })}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                settings.timeFormat === '12h'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              12h
            </button>
            <button
              onClick={() => updateSettings({ timeFormat: '24h' })}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                settings.timeFormat === '24h'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              24h
            </button>
          </div>
        </div>
      </div>

      {/* 4. Data Backup & Export Bento Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Portability</p>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Data Storage & Backup
          </h3>
        </div>

        {importStatus && (
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
            {importStatus}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <button
            onClick={exportTasksJSON}
            className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-indigo-500" />
            Export JSON Backup
          </button>

          <button
            onClick={exportTasksCSV}
            className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-500" />
            Export CSV Spreadsheet
          </button>

          <label className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm">
            <Upload className="w-4 h-4 text-amber-500" />
            <span>Restore JSON File</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>
        </div>

        {/* Reset All Data Section */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-rose-600 block">Delete All Data</span>
            <span className="text-slate-400">Reset local tasks, custom categories and settings</span>
          </div>

          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/80 font-bold hover:bg-rose-100 transition-colors shadow-sm"
            >
              Reset Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetAllData();
                  setShowResetConfirm(false);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white font-bold shadow"
              >
                Confirm Delete All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 5. About App */}
      <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs text-slate-500 space-y-2 shadow-sm">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold">
          <Info className="w-4 h-4 text-indigo-500" />
          <span>Smart Daily Task & Notification App v1.0</span>
        </div>
        <p className="leading-relaxed text-slate-400">
          Designed for personal daily planning, automated reminders, recurring routines, and real-time task expiration management in a modern Bento Grid layout.
        </p>
      </div>
    </div>
  );
};
