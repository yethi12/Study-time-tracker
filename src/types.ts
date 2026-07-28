export interface DailyLog {
  date: string; // ISO format 'YYYY-MM-DD'
  dayOfWeek: string; // 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'
  targetHours: number; // e.g. 8
  actualHours: number; // e.g. 6.5
  meditationDone: boolean; // 10 min daily meditation check
  notes?: string;
}

export interface Settings {
  defaultTargetHours: number; // default 8
  meditationTargetMins: number; // default 10
  userName?: string;
}

export interface EfficiencyTier {
  symbol: string;
  name: string;
  code: 'S' | 'A' | 'B' | 'C' | 'D';
  minScore: number; // 0 to 100
  color: string; // Tailwind color class e.g. 'text-amber-500'
  bgColor: string;
  borderColor: string;
  badgeBg: string;
  description: string;
}

export interface WeeklyStats {
  weekStart: string; // YYYY-MM-DD (Monday)
  weekEnd: string; // YYYY-MM-DD (Sunday)
  totalTargetHours: number;
  totalActualHours: number;
  studyAdherencePct: number; // (actual / target) * 100
  meditationCompletedDays: number;
  meditationAdherencePct: number; // (completedDays / 7) * 100
  overallScorePct: number; // weighted combination (e.g., 80% study + 20% meditation)
  tier: EfficiencyTier;
  daysMetGoal: number;
}
