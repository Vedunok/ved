import { Habit, DailyLog } from './types';

const HABITS_KEY = 'atomic-habits-tracker';
const LOGS_KEY = 'atomic-habits-logs';

export function loadHabits(): Habit[] {
  try {
    const data = localStorage.getItem(HABITS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveHabits(habits: Habit[]): void {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export function loadLogs(): DailyLog[] {
  try {
    const data = localStorage.getItem(LOGS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveLogs(logs: DailyLog[]): void {
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export function getStreak(habit: Habit): number {
  let streak = 0;
  const today = new Date();
  const date = new Date(today);
  
  // Check if today is completed, if not start from yesterday
  const todayStr = date.toISOString().split('T')[0];
  if (!habit.completions[todayStr]) {
    date.setDate(date.getDate() - 1);
  }
  
  while (true) {
    const dateStr = date.toISOString().split('T')[0];
    if (habit.completions[dateStr]) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
}

export function getLongestStreak(habit: Habit): number {
  const dates = Object.keys(habit.completions)
    .filter(d => habit.completions[d])
    .sort();
  
  if (dates.length === 0) return 0;
  
  let longest = 1;
  let current = 1;
  
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  
  return longest;
}

export function getCompletionRate(habit: Habit, days: number = 30): number {
  const today = new Date();
  let completed = 0;
  let total = 0;
  
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    if (habit.completions[dateStr] !== undefined) {
      total++;
      if (habit.completions[dateStr]) completed++;
    }
  }
  
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

export function getLast7Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.push(date.toISOString().split('T')[0]);
  }
  return days;
}

export function getLast30Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.push(date.toISOString().split('T')[0]);
  }
  return days;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatDayName(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('ru-RU', { weekday: 'short' });
}
