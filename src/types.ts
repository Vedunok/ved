export interface Habit {
  id: string;
  name: string;
  identity: string; // "Я — человек, который..."
  category: 'health' | 'mind' | 'productivity' | 'relationships' | 'finance' | 'creativity';
  twoMinuteVersion: string; // Правило 2 минут
  stackAfter?: string; // Привычка-стэкинг: "После [текущая привычка] я [новая привычка]"
  color: string;
  icon: string;
  createdAt: string;
  completions: Record<string, boolean>; // date string -> boolean
}

export interface DailyLog {
  date: string;
  reflection: string;
  onePercentBetter: string;
}

export type ViewMode = 'dashboard' | 'add' | 'stats' | 'philosophy';
