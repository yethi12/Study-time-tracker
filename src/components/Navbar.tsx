import React from 'react';
import { Calendar, ChevronLeft, ChevronRight, Settings, RotateCcw, Zap } from 'lucide-react';
import { WeeklyStats } from '../types';
import { formatWeekRangeReadable } from '../utils/dateUtils';

interface NavbarProps {
  currentWeekMondayIso: string;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onJumpToCurrentWeek: () => void;
  isCurrentWeek: boolean;
  stats: WeeklyStats;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentWeekMondayIso,
  onPrevWeek,
  onNextWeek,
  onJumpToCurrentWeek,
  isCurrentWeek,
  stats,
  onOpenSettings,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand & Symbol */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-emerald-500 to-indigo-600 p-0.5 shadow-lg shadow-amber-500/10">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <span className="text-xl">{stats.tier.symbol}</span>
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-slate-100 tracking-tight">Study & Habit Tracker</h1>
                <span className={`px-2 py-0.5 text-xs rounded-full border font-semibold ${stats.tier.badgeBg}`}>
                  {stats.tier.code}-TIER
                </span>
              </div>
              <p className="text-xs text-slate-400">Accountability through numbers & visual progress</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 md:hidden">
            <div className="flex items-center space-x-1 px-2 py-1 bg-slate-950/80 border border-slate-800 rounded-lg text-xs font-mono text-slate-300">
              <Zap className="w-3 h-3 text-amber-400" />
              <span className="text-amber-400 font-bold">{stats.overallScorePct}%</span>
            </div>

            <button
              onClick={onOpenSettings}
              className="p-2 text-slate-400 hover:text-slate-100 bg-slate-800/80 rounded-lg hover:bg-slate-700 transition"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Week Navigator */}
        <div className="flex items-center justify-between md:justify-center bg-slate-950/70 border border-slate-800 rounded-xl p-1.5 space-x-2">
          <button
            onClick={onPrevWeek}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition"
            title="Previous Week"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2 px-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-slate-200">
              {formatWeekRangeReadable(currentWeekMondayIso)}
            </span>
          </div>

          <button
            onClick={onNextWeek}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition"
            title="Next Week"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {!isCurrentWeek && (
            <button
              onClick={onJumpToCurrentWeek}
              className="flex items-center space-x-1 text-xs px-2.5 py-1 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 rounded-md font-medium border border-emerald-500/30 transition ml-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Today</span>
            </button>
          )}
        </div>

        {/* Action Controls */}
        <div className="hidden md:flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-lg text-xs font-mono text-slate-300">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Overall Score: <strong className="text-amber-400">{stats.overallScorePct}%</strong></span>
          </div>

          <button
            onClick={onOpenSettings}
            className="p-2 text-slate-400 hover:text-slate-100 bg-slate-800/80 rounded-lg hover:bg-slate-700 transition"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
