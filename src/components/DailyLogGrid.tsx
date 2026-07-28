import React from 'react';
import { DailyLog } from '../types';
import { DailyLogCard } from './DailyLogCard';
import { CalendarDays } from 'lucide-react';

interface DailyLogGridProps {
  logs: DailyLog[];
  onUpdateLog: (updated: DailyLog) => void;
  onStartFocusTimer: (dateIso: string) => void;
}

export const DailyLogGrid: React.FC<DailyLogGridProps> = ({
  logs,
  onUpdateLog,
  onStartFocusTimer,
}) => {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CalendarDays className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-slate-100 tracking-tight">
            Daily Schedule & Study Logging
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          Mon - Sun (Assign goals & log actual hours)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {logs.map((log) => (
          <DailyLogCard
            key={log.date}
            log={log}
            onUpdateLog={onUpdateLog}
            onStartFocusTimer={onStartFocusTimer}
          />
        ))}
      </div>
    </section>
  );
};
