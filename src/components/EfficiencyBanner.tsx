import React from 'react';
import { WeeklyStats } from '../types';
import { Target, Clock, CheckCircle2, Award, Flame, TrendingUp } from 'lucide-react';

interface EfficiencyBannerProps {
  stats: WeeklyStats;
  onQuickFocusClick?: () => void;
}

export const EfficiencyBanner: React.FC<EfficiencyBannerProps> = ({ stats, onQuickFocusClick }) => {
  const {
    totalTargetHours,
    totalActualHours,
    studyAdherencePct,
    meditationCompletedDays,
    meditationAdherencePct,
    overallScorePct,
    tier,
    daysMetGoal,
  } = stats;

  const hoursDiff = Math.round((totalActualHours - totalTargetHours) * 10) / 10;
  const progressPercent = Math.min(100, Math.round((totalActualHours / (totalTargetHours || 1)) * 100));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
      {/* Background Decorative Accent */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-gradient-to-br from-amber-500/10 via-emerald-500/10 to-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Tier Symbol & Grade Badge */}
        <div className="lg:col-span-5 flex items-center space-x-5 border-b lg:border-b-0 lg:border-r border-slate-800/80 pb-5 lg:pb-0 lg:pr-6">
          <div className={`relative flex items-center justify-center w-20 h-20 rounded-2xl ${tier.bgColor} border ${tier.borderColor} shadow-inner shrink-0`}>
            <span className="text-4xl animate-pulse">{tier.symbol}</span>
            <span className="absolute -bottom-2 -right-1 px-2 py-0.5 text-[10px] uppercase font-extrabold rounded-md bg-slate-950 text-slate-200 border border-slate-700 shadow">
              {tier.code}-TIER
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className={`text-xl font-extrabold tracking-tight ${tier.color}`}>
                {tier.name}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {overallScorePct}% Efficiency
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
              {tier.description}
            </p>
            <div className="flex items-center space-x-3 pt-1 text-xs text-slate-400">
              <span className="flex items-center space-x-1 text-emerald-400">
                <Flame className="w-3.5 h-3.5 fill-emerald-400/20" />
                <span>{daysMetGoal}/7 days goal met</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1 text-indigo-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{meditationCompletedDays}/7 days meditated</span>
              </span>
            </div>
          </div>
        </div>

        {/* Numbers & Adherence Progress Bar */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-slate-100">
            {/* Studied Hours Sum */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Total Studied</span>
                </span>
                <span className="font-mono text-[10px] text-slate-500">Weekly Sum</span>
              </div>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-2xl font-black text-amber-400 font-mono tracking-tight">
                  {totalActualHours}
                </span>
                <span className="text-xs text-slate-400 font-medium">/ {totalTargetHours} hrs</span>
              </div>
            </div>

            {/* Study Pattern Adherence % */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="flex items-center space-x-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Pattern Adherence</span>
                </span>
              </div>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                  {studyAdherencePct}%
                </span>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  hoursDiff >= 0 
                    ? 'bg-emerald-500/20 text-emerald-300' 
                    : 'bg-rose-500/20 text-rose-300'
                }`}>
                  {hoursDiff >= 0 ? `+${hoursDiff}h surplus` : `${hoursDiff}h deficit`}
                </span>
              </div>
            </div>

            {/* Daily Meditation Adherence */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>10-Min Meditation</span>
                </span>
              </div>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-2xl font-black text-indigo-400 font-mono tracking-tight">
                  {meditationAdherencePct}%
                </span>
                <span className="text-xs text-slate-400">{meditationCompletedDays}/7 Days</span>
              </div>
            </div>
          </div>

          {/* Visual Goal Completion Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span className="flex items-center space-x-1 font-medium">
                <Target className="w-3.5 h-3.5 text-amber-400" />
                <span>Weekly Hours Goal Progress</span>
              </span>
              <span className="font-mono text-xs font-bold text-slate-200">
                {totalActualHours.toFixed(1)} / {totalTargetHours.toFixed(1)} Hours ({progressPercent}%)
              </span>
            </div>

            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-400 transition-all duration-500 shadow-sm"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
