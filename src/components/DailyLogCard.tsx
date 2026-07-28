import React, { useState } from 'react';
import { DailyLog } from '../types';
import { Check, Plus, Minus, Timer, Notebook, Flame } from 'lucide-react';
import { getTodayIso } from '../utils/dateUtils';

interface DailyLogCardProps {
  log: DailyLog;
  onUpdateLog: (updated: DailyLog) => void;
  onStartFocusTimer: (dateIso: string) => void;
}

export const DailyLogCard: React.FC<DailyLogCardProps> = ({ log, onUpdateLog, onStartFocusTimer }) => {
  const isToday = log.date === getTodayIso();
  const [showNotes, setShowNotes] = useState(!!log.notes);

  const target = log.targetHours || 0;
  const actual = log.actualHours || 0;
  const dayEfficiencyPct = target > 0 ? Math.round((actual / target) * 100) : 0;
  const metGoal = actual >= target && target > 0;

  const handleActualChange = (newVal: number) => {
    const validVal = Math.max(0, Math.round(newVal * 10) / 10);
    onUpdateLog({ ...log, actualHours: validVal });
  };

  const handleTargetChange = (newVal: number) => {
    const validVal = Math.max(0.5, Math.round(newVal * 10) / 10);
    onUpdateLog({ ...log, targetHours: validVal });
  };

  const toggleMeditation = () => {
    onUpdateLog({ ...log, meditationDone: !log.meditationDone });
  };

  // Badge styling depending on daily efficiency
  const getEfficiencyBadgeClass = () => {
    if (dayEfficiencyPct >= 100) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    if (dayEfficiencyPct >= 75) return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
    if (dayEfficiencyPct >= 50) return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    if (actual > 0) return 'bg-violet-500/20 text-violet-300 border-violet-500/40';
    return 'bg-slate-800 text-slate-400 border-slate-700';
  };

  return (
    <div
      className={`rounded-2xl p-4 transition-all duration-200 border flex flex-col justify-between ${
        isToday
          ? 'bg-slate-900/90 border-emerald-500/50 shadow-lg shadow-emerald-500/5 ring-1 ring-emerald-500/30'
          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
      }`}
    >
      <div>
        {/* Top Header: Day & Today Indicator & Efficiency Pill */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-base font-bold text-slate-100 uppercase tracking-wide">
              {log.dayOfWeek}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {log.date.slice(5)}
            </span>
            {isToday && (
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                Today
              </span>
            )}
          </div>

          <span
            className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full border ${getEfficiencyBadgeClass()}`}
          >
            {dayEfficiencyPct}%
          </span>
        </div>

        {/* Target Hours Input */}
        <div className="flex items-center justify-between bg-slate-950/70 border border-slate-800 rounded-xl p-2 mb-3">
          <span className="text-xs text-slate-400 font-medium">Goal Target</span>
          <div className="flex items-center space-x-1">
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              value={target}
              onChange={(e) => handleTargetChange(parseFloat(e.target.value) || 0)}
              className="w-14 bg-slate-900 border border-slate-700 text-slate-100 text-center text-xs font-mono font-bold py-1 rounded focus:outline-none focus:border-emerald-500"
            />
            <span className="text-xs text-slate-400 font-mono">hrs</span>
          </div>
        </div>

        {/* Actual Studied Hours Input */}
        <div className="space-y-2 mb-3">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-semibold flex items-center space-x-1">
              <span>Actual Studied</span>
              {metGoal && <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />}
            </span>
            <span className="font-mono text-emerald-400 font-bold text-sm">{actual} hrs</span>
          </div>

          {/* Direct Input & Adjusters */}
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => handleActualChange(actual - 0.5)}
              className="py-2 px-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg flex items-center justify-center transition active:scale-95 touch-manipulation"
              title="Subtract 0.5 hours"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleActualChange(actual + 0.5)}
              className="py-2 px-1 bg-slate-800 hover:bg-emerald-900/40 text-emerald-300 rounded-lg text-xs font-mono font-semibold transition active:scale-95 border border-emerald-500/20 touch-manipulation"
            >
              +0.5h
            </button>
            <button
              onClick={() => handleActualChange(actual + 1.0)}
              className="py-2 px-1 bg-slate-800 hover:bg-emerald-900/40 text-emerald-300 rounded-lg text-xs font-mono font-semibold transition active:scale-95 border border-emerald-500/20 touch-manipulation"
            >
              +1.0h
            </button>
            <button
              onClick={() => handleActualChange(actual + 2.0)}
              className="py-2 px-1 bg-slate-800 hover:bg-emerald-900/40 text-emerald-300 rounded-lg text-xs font-mono font-semibold transition active:scale-95 border border-emerald-500/20 touch-manipulation"
            >
              +2.0h
            </button>
          </div>
        </div>

        {/* 10-Min Meditation Daily Checkbox */}
        <div
          onClick={toggleMeditation}
          className={`cursor-pointer border rounded-xl p-2.5 flex items-center justify-between transition-all duration-200 select-none ${
            log.meditationDone
              ? 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200 shadow-sm'
              : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center transition ${
                log.meditationDone
                  ? 'bg-indigo-500 text-slate-950 font-bold'
                  : 'bg-slate-800 border border-slate-700'
              }`}
            >
              {log.meditationDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
            <span className="text-xs font-medium">10-Min Meditation</span>
          </div>
          <span className="text-base">🧘</span>
        </div>
      </div>

      {/* Footer Controls: Timer & Optional Notes */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <button
          onClick={() => onStartFocusTimer(log.date)}
          className="flex items-center space-x-1.5 text-slate-400 hover:text-amber-400 transition py-1"
          title="Start live focus timer for this day"
        >
          <Timer className="w-3.5 h-3.5" />
          <span>Timer</span>
        </button>

        <button
          onClick={() => setShowNotes(!showNotes)}
          className={`flex items-center space-x-1 transition py-1 ${
            log.notes ? 'text-emerald-400 font-medium' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Notebook className="w-3.5 h-3.5" />
          <span>{log.notes ? 'Notes ✓' : '+ Note'}</span>
        </button>
      </div>

      {/* Notes Expansion */}
      {showNotes && (
        <div className="mt-2 pt-2 border-t border-slate-800/60">
          <textarea
            rows={2}
            value={log.notes || ''}
            onChange={(e) => onUpdateLog({ ...log, notes: e.target.value })}
            placeholder="Key study milestones, topics covered, or focus notes..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 resize-none"
          />
        </div>
      )}
    </div>
  );
};
