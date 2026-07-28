import React, { useState, useEffect, useMemo } from 'react';
import { DailyLog, Settings } from './types';
import {
  loadAllLogs,
  saveAllLogs,
  loadSettings,
  saveSettings,
  getLogsForWeek,
} from './utils/storage';
import {
  getMonday,
  formatDateIso,
  addWeeksIso,
} from './utils/dateUtils';
import { calculateWeeklyStats } from './utils/efficiencyUtils';
import { Navbar } from './components/Navbar';
import { EfficiencyBanner } from './components/EfficiencyBanner';
import { DailyLogGrid } from './components/DailyLogGrid';
import { ChartsView } from './components/ChartsView';
import { FocusTimerModal } from './components/FocusTimerModal';
import { SettingsModal } from './components/SettingsModal';
import { Zap, Target, BookOpen, ShieldCheck } from 'lucide-react';

export default function App() {
  const [allLogs, setAllLogs] = useState<Record<string, DailyLog>>({});
  const [settings, setSettings] = useState<Settings>(loadSettings());

  // Week navigation state (default to current week Monday)
  const currentMondayIso = useMemo(() => formatDateIso(getMonday(new Date())), []);
  const [selectedMondayIso, setSelectedMondayIso] = useState<string>(currentMondayIso);

  // Modals state
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [timerDateIso, setTimerDateIso] = useState<string>(formatDateIso(new Date()));
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load initial logs
  useEffect(() => {
    const loaded = loadAllLogs();
    setAllLogs(loaded);
  }, []);

  // Sync state to localStorage whenever logs or settings change
  const handleUpdateLog = (updatedLog: DailyLog) => {
    const newLogs = {
      ...allLogs,
      [updatedLog.date]: updatedLog,
    };
    setAllLogs(newLogs);
    saveAllLogs(newLogs);
  };

  const handleSaveSettings = (newSettings: Settings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleResetSampleData = () => {
    localStorage.removeItem('study_tracker_daily_logs_v1');
    const freshLogs = loadAllLogs();
    setAllLogs(freshLogs);
  };

  const handlePrevWeek = () => {
    setSelectedMondayIso((prev) => addWeeksIso(prev, -1));
  };

  const handleNextWeek = () => {
    setSelectedMondayIso((prev) => addWeeksIso(prev, 1));
  };

  const handleJumpToCurrentWeek = () => {
    setSelectedMondayIso(currentMondayIso);
  };

  const handleStartFocusTimer = (dateIso: string) => {
    setTimerDateIso(dateIso);
    setIsTimerOpen(true);
  };

  const handleAddLoggedHours = (dateIso: string, hoursToAdd: number) => {
    const existing = allLogs[dateIso] || {
      date: dateIso,
      dayOfWeek: new Date(dateIso + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
      targetHours: settings.defaultTargetHours,
      actualHours: 0,
      meditationDone: false,
    };

    const updated: DailyLog = {
      ...existing,
      actualHours: Math.round((existing.actualHours + hoursToAdd) * 10) / 10,
    };

    handleUpdateLog(updated);
  };

  // Get active week logs (Monday to Sunday)
  const activeWeekLogs = useMemo(() => {
    return getLogsForWeek(allLogs, selectedMondayIso, settings.defaultTargetHours);
  }, [allLogs, selectedMondayIso, settings.defaultTargetHours]);

  // Calculate active week efficiency stats
  const sundayIso = useMemo(() => addWeeksIso(selectedMondayIso, 0), [selectedMondayIso]);
  const weeklyStats = useMemo(() => {
    return calculateWeeklyStats(activeWeekLogs, selectedMondayIso, sundayIso);
  }, [activeWeekLogs, selectedMondayIso, sundayIso]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 flex flex-col justify-between">
      <div>
        {/* Navigation Bar */}
        <Navbar
          currentWeekMondayIso={selectedMondayIso}
          onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek}
          onJumpToCurrentWeek={handleJumpToCurrentWeek}
          isCurrentWeek={selectedMondayIso === currentMondayIso}
          stats={weeklyStats}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* Main Workspace Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
          {/* Section 1: Hero Efficiency & Adherence Banner */}
          <EfficiencyBanner
            stats={weeklyStats}
            onQuickFocusClick={() => handleStartFocusTimer(formatDateIso(new Date()))}
          />

          {/* Section 2: Daily Schedule & Hours Input Grid */}
          <DailyLogGrid
            logs={activeWeekLogs}
            onUpdateLog={handleUpdateLog}
            onStartFocusTimer={handleStartFocusTimer}
          />

          {/* Section 3: Visual Analytics Charts & Trend Analysis */}
          <ChartsView
            logs={activeWeekLogs}
            allLogs={allLogs}
            selectedMondayIso={selectedMondayIso}
            defaultTargetHours={settings.defaultTargetHours}
          />
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium text-slate-300">
              Daily Schedule & Habit Efficiency Engine
            </span>
          </div>

          <div className="flex items-center space-x-4 text-slate-400">
            <span>Goal: {settings.defaultTargetHours} hrs/day</span>
            <span>•</span>
            <span>Meditation: {settings.meditationTargetMins} min/day</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <FocusTimerModal
        isOpen={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
        selectedDateIso={timerDateIso}
        onAddLoggedHours={handleAddLoggedHours}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        onResetSampleData={handleResetSampleData}
      />
    </div>
  );
}
