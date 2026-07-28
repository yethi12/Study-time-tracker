import React, { useState, useMemo } from 'react';
import { DailyLog } from '../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
  LineChart,
  Line,
} from 'recharts';
import {
  BarChart3,
  LineChart as LineChartIcon,
  CheckCircle2,
  Award,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  Calendar,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { addWeeksIso, getDaysOfCurrentWeek, formatWeekRangeReadable } from '../utils/dateUtils';
import { getLogsForWeek } from '../utils/storage';

interface ChartsViewProps {
  logs: DailyLog[]; // active week logs
  allLogs: Record<string, DailyLog>;
  selectedMondayIso: string;
  defaultTargetHours?: number;
}

export type TimeHorizon = 'daily' | 'compare' | 'weeks' | 'monthly' | 'yearly';
export type PrimaryMetric = 'hours' | 'efficiency' | 'meditation';
export type ChartStyle = 'bar' | 'area';

export const ChartsView: React.FC<ChartsViewProps> = ({
  logs,
  allLogs,
  selectedMondayIso,
  defaultTargetHours = 8,
}) => {
  const [horizon, setHorizon] = useState<TimeHorizon>('compare');
  const [metric, setMetric] = useState<PrimaryMetric>('hours');
  const [chartStyle, setChartStyle] = useState<ChartStyle>('bar');

  // --- 1. Daily View Data (Selected Week) ---
  const dailyChartData = useMemo(() => {
    return logs.map((log) => {
      const target = log.targetHours || 0;
      const actual = log.actualHours || 0;
      const efficiency = target > 0 ? Math.round((actual / target) * 100) : 0;

      return {
        label: log.dayOfWeek,
        date: log.date.slice(5),
        Target: target,
        Actual: actual,
        Efficiency: efficiency,
        Meditation: log.meditationDone ? 1 : 0,
      };
    });
  }, [logs]);

  // --- 2. Week-over-Week Comparison Data ---
  const prevMondayIso = useMemo(() => addWeeksIso(selectedMondayIso, -1), [selectedMondayIso]);
  const prevWeekLogs = useMemo(() => {
    return getLogsForWeek(allLogs, prevMondayIso, defaultTargetHours);
  }, [allLogs, prevMondayIso, defaultTargetHours]);

  const comparisonChartData = useMemo(() => {
    return logs.map((log, index) => {
      const prevLog = prevWeekLogs[index] || { targetHours: 8, actualHours: 0, meditationDone: false };
      const currentActual = log.actualHours || 0;
      const prevActual = prevLog.actualHours || 0;

      const currentEff = log.targetHours > 0 ? Math.round((currentActual / log.targetHours) * 100) : 0;
      const prevEff = prevLog.targetHours > 0 ? Math.round((prevActual / prevLog.targetHours) * 100) : 0;

      return {
        label: log.dayOfWeek,
        'Current Week (Hrs)': currentActual,
        'Previous Week (Hrs)': prevActual,
        'Current Week Goal': log.targetHours || 0,
        'Current Efficiency %': currentEff,
        'Previous Efficiency %': prevEff,
        'Current Meditation': log.meditationDone ? 1 : 0,
        'Previous Meditation': prevLog.meditationDone ? 1 : 0,
      };
    });
  }, [logs, prevWeekLogs]);

  // Calculated totals for Comparison Banner
  const currentWeekTotalActual = useMemo(() => logs.reduce((acc, l) => acc + (l.actualHours || 0), 0), [logs]);
  const prevWeekTotalActual = useMemo(() => prevWeekLogs.reduce((acc, l) => acc + (l.actualHours || 0), 0), [prevWeekLogs]);
  const hoursDelta = Math.round((currentWeekTotalActual - prevWeekTotalActual) * 10) / 10;
  const hoursPctChange = prevWeekTotalActual > 0
    ? Math.round(((currentWeekTotalActual - prevWeekTotalActual) / prevWeekTotalActual) * 100)
    : 0;

  const currentMeditationCount = useMemo(() => logs.filter((l) => l.meditationDone).length, [logs]);
  const prevMeditationCount = useMemo(() => prevWeekLogs.filter((l) => l.meditationDone).length, [prevWeekLogs]);

  // --- 3. Multi-Week Data (Past 8 Weeks) ---
  const multiWeekChartData = useMemo(() => {
    const data = [];
    for (let i = -7; i <= 0; i++) {
      const mondayIso = addWeeksIso(selectedMondayIso, i);
      const wLogs = getLogsForWeek(allLogs, mondayIso, defaultTargetHours);

      const targetSum = wLogs.reduce((a, c) => a + (c.targetHours || 0), 0);
      const actualSum = wLogs.reduce((a, c) => a + (c.actualHours || 0), 0);
      const medCount = wLogs.filter((c) => c.meditationDone).length;
      const effPct = targetSum > 0 ? Math.round((actualSum / targetSum) * 100) : 0;

      const dateObj = new Date(mondayIso + 'T00:00:00');
      const label = `W${i === 0 ? ' (Now)' : i} ${dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

      data.push({
        label,
        Target: Math.round(targetSum * 10) / 10,
        Actual: Math.round(actualSum * 10) / 10,
        Efficiency: effPct,
        MeditationDays: medCount,
      });
    }
    return data;
  }, [allLogs, selectedMondayIso, defaultTargetHours]);

  // --- 4. Monthly Data (Current Year) ---
  const monthlyChartData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return months.map((mName, mIndex) => {
      let mTarget = 0;
      let mActual = 0;
      let mMeditationDays = 0;

      (Object.values(allLogs) as DailyLog[]).forEach((log) => {
        const d = new Date(log.date + 'T00:00:00');
        if (d.getFullYear() === currentYear && d.getMonth() === mIndex) {
          mTarget += log.targetHours || 0;
          mActual += log.actualHours || 0;
          if (log.meditationDone) mMeditationDays++;
        }
      });

      const eff = mTarget > 0 ? Math.round((mActual / mTarget) * 100) : 0;

      return {
        label: mName,
        Target: Math.round(mTarget * 10) / 10,
        Actual: Math.round(mActual * 10) / 10,
        Efficiency: eff,
        MeditationDays: mMeditationDays,
      };
    });
  }, [allLogs]);

  // --- 5. Yearly Data ---
  const yearlyChartData = useMemo(() => {
    const yearsMap: Record<string, { target: number; actual: number; med: number }> = {};

    (Object.values(allLogs) as DailyLog[]).forEach((log) => {
      const year = log.date.slice(0, 4);
      if (!yearsMap[year]) {
        yearsMap[year] = { target: 0, actual: 0, med: 0 };
      }
      yearsMap[year].target += log.targetHours || 0;
      yearsMap[year].actual += log.actualHours || 0;
      if (log.meditationDone) yearsMap[year].med++;
    });

    return Object.keys(yearsMap)
      .sort()
      .map((yr) => {
        const item = yearsMap[yr];
        const eff = item.target > 0 ? Math.round((item.actual / item.target) * 100) : 0;
        return {
          label: yr,
          Target: Math.round(item.target * 10) / 10,
          Actual: Math.round(item.actual * 10) / 10,
          Efficiency: eff,
          MeditationDays: item.med,
        };
      });
  }, [allLogs]);

  // Determine active dataset based on horizon state
  const activeChartData = useMemo(() => {
    switch (horizon) {
      case 'daily':
        return dailyChartData;
      case 'compare':
        return comparisonChartData;
      case 'weeks':
        return multiWeekChartData;
      case 'monthly':
        return monthlyChartData;
      case 'yearly':
        return yearlyChartData;
      default:
        return dailyChartData;
    }
  }, [horizon, dailyChartData, comparisonChartData, multiWeekChartData, monthlyChartData, yearlyChartData]);

  // Format Y-Axis label unit
  const getYAxisUnit = () => {
    if (metric === 'hours') return 'h';
    if (metric === 'efficiency') return '%';
    return ' days';
  };

  return (
    <section className="space-y-6">
      {/* Header & Controls Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-slate-100 tracking-tight">
                Interactive Analytics & Multi-Horizon Progress
              </h2>
              <p className="text-xs text-slate-400">
                Customizable Y-Axis, Week-over-Week overlay, monthly, & yearly trends
              </p>
            </div>
          </div>

          {/* Time Horizon Selector Pills (Scrollable on mobile) */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-full bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setHorizon('daily')}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition ${
                horizon === 'daily'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setHorizon('compare')}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 flex items-center space-x-1 transition ${
                horizon === 'compare'
                  ? 'bg-emerald-500 text-slate-950 shadow font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Week vs Week</span>
            </button>
            <button
              onClick={() => setHorizon('weeks')}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition ${
                horizon === 'weeks'
                  ? 'bg-indigo-500 text-slate-100 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              8-Week Trend
            </button>
            <button
              onClick={() => setHorizon('monthly')}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition ${
                horizon === 'monthly'
                  ? 'bg-indigo-500 text-slate-100 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Monthly ({new Date().getFullYear()})
            </button>
            <button
              onClick={() => setHorizon('yearly')}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition ${
                horizon === 'yearly'
                  ? 'bg-indigo-500 text-slate-100 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        {/* Metric & Chart Style Adjusters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          {/* Y-Axis / Metric Focus */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full">
            <span className="text-slate-400 font-medium flex items-center space-x-1 shrink-0">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <span>Y-Axis:</span>
            </span>
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
              <button
                onClick={() => setMetric('hours')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  metric === 'hours'
                    ? 'bg-slate-800 text-amber-400 border border-amber-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Studied Hours
              </button>
              <button
                onClick={() => setMetric('efficiency')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  metric === 'efficiency'
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Efficiency %
              </button>
              <button
                onClick={() => setMetric('meditation')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  metric === 'meditation'
                    ? 'bg-slate-800 text-indigo-400 border border-indigo-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Meditation
              </button>
            </div>
          </div>

          {/* Chart Rendering Type */}
          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-slate-400 font-medium">Type:</span>
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setChartStyle('bar')}
                className={`px-2.5 py-1 rounded-md transition ${
                  chartStyle === 'bar' ? 'bg-slate-800 text-slate-100 font-bold' : 'text-slate-400'
                }`}
              >
                Bar
              </button>
              <button
                onClick={() => setChartStyle('area')}
                className={`px-2.5 py-1 rounded-md transition ${
                  chartStyle === 'area' ? 'bg-slate-800 text-slate-100 font-bold' : 'text-slate-400'
                }`}
              >
                Area
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Week-over-Week Overlay Comparison Banner (Visible in 'compare' mode) */}
      {horizon === 'compare' && (
        <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-900 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Week Comparison
                </span>
                <h3 className="text-sm font-bold text-slate-100">
                  Current Week vs Previous Week Performance
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Comparing {formatWeekRangeReadable(selectedMondayIso)} against {formatWeekRangeReadable(prevMondayIso)}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:space-x-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-center sm:text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-medium">Current</span>
                <span className="text-base sm:text-lg font-black font-mono text-emerald-400">{currentWeekTotalActual} h</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-center sm:text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-medium">Previous</span>
                <span className="text-base sm:text-lg font-black font-mono text-slate-400">{prevWeekTotalActual} h</span>
              </div>

              <div className={`rounded-xl px-2.5 py-2 border flex items-center justify-center space-x-1 ${
                hoursDelta >= 0
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
              }`}>
                {hoursDelta >= 0 ? (
                  <ArrowUpRight className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <div>
                  <span className="text-xs font-black font-mono block">
                    {hoursDelta >= 0 ? `+${hoursDelta}h` : `${hoursDelta}h`}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-semibold block">
                    {hoursDelta >= 0 ? `+${hoursPctChange}%` : `${hoursPctChange}%`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Primary Dynamic Chart Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-200 capitalize">
              {metric === 'hours' && 'Studied Hours Progression'}
              {metric === 'efficiency' && 'Efficiency % Adherence Curve'}
              {metric === 'meditation' && '10-Min Meditation Consistency'}
            </h3>
            <span className="text-xs text-slate-400">
              Horizon: <strong className="text-amber-400 uppercase">{horizon}</strong>
            </span>
          </div>

          <div className="text-right font-mono text-xs text-slate-400">
            Units: <strong className="text-slate-200">{getYAxisUnit()}</strong>
          </div>
        </div>

        {/* Dynamic Recharts Renderer */}
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartStyle === 'bar' ? (
              <BarChart data={activeChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} unit={getYAxisUnit()} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />

                {horizon === 'compare' ? (
                  <>
                    <Bar dataKey="Current Week (Hrs)" fill="#10b981" radius={[4, 4, 0, 0]} name="Current Week (Hrs)" />
                    <Bar dataKey="Previous Week (Hrs)" fill="#64748b" radius={[4, 4, 0, 0]} name="Previous Week (Hrs)" />
                  </>
                ) : metric === 'hours' ? (
                  <>
                    <Bar dataKey="Target" fill="#475569" radius={[4, 4, 0, 0]} name="Target Hours" />
                    <Bar dataKey="Actual" fill="#10b981" radius={[4, 4, 0, 0]} name="Actual Studied" />
                  </>
                ) : metric === 'efficiency' ? (
                  <Bar dataKey="Efficiency" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Efficiency %" />
                ) : (
                  <Bar
                    dataKey={horizon === 'daily' ? 'Meditation' : 'MeditationDays'}
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                    name="Meditation Days Completed"
                  />
                )}
              </BarChart>
            ) : (
              <AreaChart data={activeChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="mainGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="prevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} unit={getYAxisUnit()} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />

                {horizon === 'compare' ? (
                  <>
                    <Area type="monotone" dataKey="Current Week (Hrs)" stroke="#10b981" strokeWidth={3} fill="url(#mainGrad)" name="Current Week (Hrs)" />
                    <Area type="monotone" dataKey="Previous Week (Hrs)" stroke="#64748b" strokeWidth={2} strokeDasharray="4 4" fill="url(#prevGrad)" name="Previous Week (Hrs)" />
                  </>
                ) : metric === 'hours' ? (
                  <>
                    <Area type="monotone" dataKey="Target" stroke="#64748b" strokeWidth={2} strokeDasharray="3 3" fill="none" name="Target Hours" />
                    <Area type="monotone" dataKey="Actual" stroke="#10b981" strokeWidth={3} fill="url(#mainGrad)" name="Actual Studied" />
                  </>
                ) : metric === 'efficiency' ? (
                  <Area type="monotone" dataKey="Efficiency" stroke="#f59e0b" strokeWidth={3} fill="url(#mainGrad)" name="Efficiency %" />
                ) : (
                  <Area
                    type="monotone"
                    dataKey={horizon === 'daily' ? 'Meditation' : 'MeditationDays'}
                    stroke="#6366f1"
                    strokeWidth={3}
                    fill="url(#mainGrad)"
                    name="Meditation Days"
                  />
                )}
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Analytical Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Meditation Streak & Total */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-xl">🧘</span>
              <h4 className="text-sm font-bold text-slate-200">10-Min Meditation Habit</h4>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
              {currentMeditationCount}/7 Days
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed mb-2">
            Mindfulness increases attention stamina and retention during heavy study sessions.
          </p>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 text-slate-300">
            <span>Prev Week: <strong className="text-slate-100">{prevMeditationCount} days</strong></span>
            <span className="text-emerald-400 font-bold">
              {currentMeditationCount >= prevMeditationCount ? '↑ On Track' : '↓ Push for 7/7'}
            </span>
          </div>
        </div>

        {/* Output Hours Delta Insight */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Weekly Delta vs Prev</span>
            <div className="text-lg font-black text-slate-100 font-mono">
              {hoursDelta >= 0 ? `+${hoursDelta} hrs` : `${hoursDelta} hrs`}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {hoursDelta >= 0 ? 'Exceeding previous week baseline' : 'Slightly behind previous week'}
            </p>
          </div>
        </div>

        {/* Goal Consistency Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Goal Success Consistency</span>
            <div className="text-lg font-black text-amber-400 font-mono">
              {logs.filter((l) => l.actualHours >= l.targetHours && l.targetHours > 0).length} / 7 Days
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Met or exceeded daily study target</p>
          </div>
        </div>
      </div>
    </section>
  );
};
