import { DailyLog, Settings } from '../types';
import { getDaysOfCurrentWeek, getMonday, formatDateIso } from './dateUtils';

const LOGS_STORAGE_KEY = 'study_tracker_daily_logs_v1';
const SETTINGS_STORAGE_KEY = 'study_tracker_settings_v1';

export const DEFAULT_SETTINGS: Settings = {
  defaultTargetHours: 8,
  meditationTargetMins: 10,
  userName: 'Student',
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to load settings from localStorage', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
}

export function loadAllLogs(): Record<string, DailyLog> {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load logs from localStorage', e);
  }

  // Pre-seed current week and past 12 weeks with sample visual progress data if brand new
  const initialLogs: Record<string, DailyLog> = {};
  const currentMonday = getMonday(new Date());
  const todayIso = formatDateIso(new Date());

  // Generate past 12 weeks of realistic history up to today
  for (let weekOffset = -12; weekOffset <= 1; weekOffset++) {
    const weekMon = new Date(currentMonday);
    weekMon.setDate(currentMonday.getDate() + weekOffset * 7);
    const days = getDaysOfCurrentWeek(weekMon);

    days.forEach((day, dayIndex) => {
      const isFuture = day.dateIso > todayIso;

      // Create realistic variation across weeks
      const baseTarget = 8;
      // Slight variation based on day of week and week offset
      let baseActual = 0;
      let med = false;

      if (!isFuture) {
        // Weekend vs weekday pattern
        const isWeekend = dayIndex >= 5;
        const randomness = ((dayIndex * 3 + Math.abs(weekOffset) * 5) % 7) / 2;
        baseActual = isWeekend ? Math.max(4, 7.5 - randomness) : Math.min(10, 7.0 + randomness);

        // Make current week match the prompt's strong active pattern
        if (weekOffset === 0) {
          const sampleCurrent = [8.5, 7.5, 8.0, 6.0, 8.5, 7.0, 0.0];
          baseActual = sampleCurrent[dayIndex] || 7.0;
          med = dayIndex !== 3 && dayIndex !== 6;
        } else if (weekOffset === -1) {
          // Previous week sample data for side-by-side comparison
          const samplePrev = [7.0, 8.0, 6.5, 7.5, 8.0, 5.0, 4.0];
          baseActual = samplePrev[dayIndex] || 6.5;
          med = dayIndex % 2 === 0;
        } else {
          med = (dayIndex + Math.abs(weekOffset)) % 2 === 0;
        }
      }

      initialLogs[day.dateIso] = {
        date: day.dateIso,
        dayOfWeek: day.dayName,
        targetHours: baseTarget,
        actualHours: Math.round(baseActual * 10) / 10,
        meditationDone: med,
        notes: weekOffset === 0 && dayIndex === 0 ? 'Crushed mock exams and physics practice.' : '',
      };
    });
  }

  saveAllLogs(initialLogs);
  return initialLogs;
}

export function saveAllLogs(logs: Record<string, DailyLog>): void {
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save logs to localStorage', e);
  }
}

export function getLogsForWeek(
  allLogs: Record<string, DailyLog>,
  mondayIso: string,
  defaultTargetHours: number = 8
): DailyLog[] {
  const monday = new Date(mondayIso + 'T00:00:00');
  const days = getDaysOfCurrentWeek(monday);

  return days.map((d) => {
    if (allLogs[d.dateIso]) {
      return allLogs[d.dateIso];
    }
    // Return empty log placeholder if not logged yet
    return {
      date: d.dateIso,
      dayOfWeek: d.dayName,
      targetHours: defaultTargetHours,
      actualHours: 0,
      meditationDone: false,
      notes: '',
    };
  });
}
