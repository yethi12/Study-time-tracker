import { DailyLog, EfficiencyTier, WeeklyStats } from '../types';

export const EFFICIENCY_TIERS: EfficiencyTier[] = [
  {
    symbol: '⚡',
    name: 'S-Tier Supreme',
    code: 'S',
    minScore: 95,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10 dark:bg-amber-500/20',
    borderColor: 'border-amber-500/40',
    badgeBg: 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold',
    description: 'Unstoppable momentum! Elite adherence to study and meditation routines.',
  },
  {
    symbol: '🔥',
    name: 'A-Tier Master',
    code: 'A',
    minScore: 85,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    borderColor: 'border-emerald-500/40',
    badgeBg: 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold',
    description: 'High yield performance! Excellent discipline and steady progress.',
  },
  {
    symbol: '🎯',
    name: 'B-Tier Consistent',
    code: 'B',
    minScore: 70,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10 dark:bg-blue-500/20',
    borderColor: 'border-blue-500/40',
    badgeBg: 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white font-bold',
    description: 'Solid execution! Consistently meeting core daily milestones.',
  },
  {
    symbol: '📈',
    name: 'C-Tier Building',
    code: 'C',
    minScore: 50,
    color: 'text-violet-500',
    bgColor: 'bg-violet-500/10 dark:bg-violet-500/20',
    borderColor: 'border-violet-500/40',
    badgeBg: 'bg-gradient-to-r from-violet-600 to-purple-500 text-white font-bold',
    description: 'Building momentum. Keep pushing to close the remaining gap.',
  },
  {
    symbol: '🌱',
    name: 'D-Tier Foundation',
    code: 'D',
    minScore: 0,
    color: 'text-slate-500',
    bgColor: 'bg-slate-500/10 dark:bg-slate-500/20',
    borderColor: 'border-slate-500/40',
    badgeBg: 'bg-slate-700 text-slate-100 font-bold',
    description: 'Foundational phase. Focus on small daily wins to stay accountable.',
  },
];

export function getTierForScore(score: number): EfficiencyTier {
  for (const tier of EFFICIENCY_TIERS) {
    if (score >= tier.minScore) {
      return tier;
    }
  }
  return EFFICIENCY_TIERS[EFFICIENCY_TIERS.length - 1];
}

export function calculateWeeklyStats(
  logs: DailyLog[],
  weekStartIso: string,
  weekEndIso: string
): WeeklyStats {
  let totalTargetHours = 0;
  let totalActualHours = 0;
  let meditationCompletedDays = 0;
  let daysMetGoal = 0;

  logs.forEach((log) => {
    totalTargetHours += log.targetHours || 0;
    totalActualHours += log.actualHours || 0;
    if (log.meditationDone) {
      meditationCompletedDays += 1;
    }
    if (log.actualHours >= log.targetHours && log.targetHours > 0) {
      daysMetGoal += 1;
    }
  });

  const rawStudyPct = totalTargetHours > 0 ? (totalActualHours / totalTargetHours) * 100 : 0;
  const studyAdherencePct = Math.round(rawStudyPct * 10) / 10;

  const meditationAdherencePct = Math.round((meditationCompletedDays / 7) * 100);

  // Cap study score at 100% for overall efficiency score calculation
  const cappedStudyPct = Math.min(100, rawStudyPct);
  const overallScorePct = Math.round(0.85 * cappedStudyPct + 0.15 * meditationAdherencePct);

  const tier = getTierForScore(overallScorePct);

  return {
    weekStart: weekStartIso,
    weekEnd: weekEndIso,
    totalTargetHours: Math.round(totalTargetHours * 10) / 10,
    totalActualHours: Math.round(totalActualHours * 10) / 10,
    studyAdherencePct,
    meditationCompletedDays,
    meditationAdherencePct,
    overallScorePct,
    tier,
    daysMetGoal,
  };
}
