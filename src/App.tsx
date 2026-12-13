import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, Circle, Flame, TrendingUp, Plus, BarChart3,
  BookOpen, Target, Zap, Clock, Link2, Trash2, ChevronLeft,
  ChevronRight, Star, Award, X, Lightbulb, ArrowRight, Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Habit, ViewMode } from './types';
import {
  loadHabits, saveHabits, getToday, getStreak, getLongestStreak,
  getCompletionRate, getLast7Days, getLast30Days, formatDate, formatDayName
} from './store';

const CATEGORIES = {
  health: { label: 'Здоровье', color: 'from-emerald-500 to-green-600', emoji: '💪', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700' },
  mind: { label: 'Разум', color: 'from-purple-500 to-violet-600', emoji: '🧠', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
  productivity: { label: 'Продуктивность', color: 'from-blue-500 to-indigo-600', emoji: '⚡', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
  relationships: { label: 'Отношения', color: 'from-pink-500 to-rose-600', emoji: '❤️', bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-700' },
  finance: { label: 'Финансы', color: 'from-amber-500 to-yellow-600', emoji: '💰', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700' },
  creativity: { label: 'Творчество', color: 'from-orange-500 to-red-600', emoji: '🎨', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
};

const ICONS = ['📖', '🏃', '🧘', '💧', '🥗', '😴', '✍️', '🎯', '🧹', '💊', '🚶', '🎸', '📝', '🌅', '🧊', '🍎'];

function App() {
  const [habits, setHabits] = useState<Habit[]>(loadHabits);
  const [view, setView] = useState<ViewMode>('dashboard');
  const [selectedWeek, setSelectedWeek] = useState(0);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  const toggleCompletion = useCallback((habitId: string, date: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      const completions = { ...h.completions };
      if (completions[date]) {
        delete completions[date];
      } else {
        completions[date] = true;
        // Confetti on completing today's habit
        if (date === getToday()) {
          const todayCompletions = Object.values({ ...completions }).filter(Boolean).length;
          const totalHabits = prev.length;
          if (todayCompletions === totalHabits) {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
          }
        }
      }
      return { ...h, completions };
    }));
  }, []);

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => {
    const newHabit: Habit = {
      ...habit,
      id: crypto.randomUUID(),
      createdAt: getToday(),
      completions: {},
    };
    setHabits(prev => [...prev, newHabit]);
    setView('dashboard');
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  }, []);

  const getWeekDates = (offset: number): string[] => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 + (offset * 7));
    
    const dates: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const todayStr = getToday();
  const todayCompleted = habits.filter(h => h.completions[todayStr]).length;
  const todayProgress = habits.length > 0 ? Math.round((todayCompleted / habits.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Атомные Привычки
            </h1>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
            {[
              { key: 'dashboard', icon: Target, label: 'Трекер' },
              { key: 'add', icon: Plus, label: 'Добавить' },
              { key: 'stats', icon: BarChart3, label: 'Статистика' },
              { key: 'philosophy', icon: BookOpen, label: 'Философия' },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setView(key as ViewMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  view === key
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Dashboard
                habits={habits}
                todayProgress={todayProgress}
                todayCompleted={todayCompleted}
                toggleCompletion={toggleCompletion}
                deleteHabit={deleteHabit}
                selectedWeek={selectedWeek}
                setSelectedWeek={setSelectedWeek}
                getWeekDates={getWeekDates}
              />
            </motion.div>
          )}
          {view === 'add' && (
            <motion.div
              key="add"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AddHabitForm onAdd={addHabit} habits={habits} />
            </motion.div>
          )}
          {view === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Stats habits={habits} />
            </motion.div>
          )}
          {view === 'philosophy' && (
            <motion.div
              key="philosophy"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Philosophy />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// ==================== DASHBOARD ====================
function Dashboard({ habits, todayProgress, todayCompleted, toggleCompletion, deleteHabit, selectedWeek, setSelectedWeek, getWeekDates }: any) {
  const weekDates = getWeekDates(selectedWeek);
  const today = getToday();

  return (
    <div className="space-y-6">
      {/* Progress Card */}
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200/50"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white/80 text-sm">Сегодняшний прогресс</p>
            <p className="text-3xl font-bold mt-1">{todayCompleted}/{habits.length}</p>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
              <circle
                cx="32" cy="32" r="28" fill="none" stroke="white" strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 28}`}
                strokeDashoffset={`${2 * Math.PI * 28 * (1 - todayProgress / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-700"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">
              {todayProgress}%
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-white/80">
          <Lightbulb className="w-4 h-4" />
          <span>«Каждый день — это голос за твой новый тип личности»</span>
        </div>
      </motion.div>

      {/* Week Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setSelectedWeek((w: number) => w - 1)}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div className="flex gap-1">
          {weekDates.map((date: string) => {
            const dayName = formatDayName(date);
            const dayNum = new Date(date + 'T00:00:00').getDate();
            const isToday = date === today;
            const isFuture = new Date(date) > new Date(today);
            
            return (
              <div
                key={date}
                className={`flex flex-col items-center px-2 py-1.5 rounded-lg ${
                  isToday ? 'bg-indigo-100' : ''
                }`}
              >
                <span className={`text-xs ${isToday ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
                  {dayName}
                </span>
                <span className={`text-sm font-medium ${isToday ? 'text-indigo-700' : 'text-slate-600'} ${isFuture ? 'opacity-40' : ''}`}>
                  {dayNum}
                </span>
              </div>
            );
          })}
        </div>
        <button
          onClick={() => setSelectedWeek((w: number) => Math.min(w + 1, 0))}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          disabled={selectedWeek >= 0}
        >
          <ChevronRight className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Habits Grid */}
      {habits.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🌱</div>
          <h3 className="text-xl font-semibold text-slate-700 mb-2">Начни свой путь</h3>
          <p className="text-slate-500 mb-4">
            «Путешествие в 1000 миль начинается с одного шага»
          </p>
          <p className="text-slate-400 text-sm">
            Добавь свою первую привычку и начни меняться
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((habit: Habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              weekDates={weekDates}
              today={today}
              onToggle={toggleCompletion}
              onDelete={deleteHabit}
            />
          ))}
        </div>
      )}

      {/* "Don't Break the Chain" reminder */}
      {habits.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <Flame className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800">Не пропускай дважды</p>
            <p className="text-xs text-amber-600 mt-0.5">
              Пропустить один раз — случайность. Пропустить дважды — начало новой (плохой) привычки.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== HABIT ROW ====================
function HabitRow({ habit, weekDates, today, onToggle, onDelete }: any) {
  const [showDelete, setShowDelete] = useState(false);
  const streak = getStreak(habit);
  const cat = CATEGORIES[habit.category as keyof typeof CATEGORIES];

  return (
    <motion.div
      layout
      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-3">
        {/* Habit Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-lg">{habit.icon}</span>
            <h3 className="font-semibold text-slate-800 truncate">{habit.name}</h3>
            {streak > 0 && (
              <span className="flex items-center gap-0.5 text-xs font-medium text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-full">
                <Flame className="w-3 h-3" />
                {streak}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5 truncate">
            «{habit.identity}»
          </p>
        </div>

        {/* Week checkboxes */}
        <div className="flex gap-1.5">
          {weekDates.map((date: string) => {
            const isCompleted = habit.completions[date];
            const isToday = date === today;
            const isFuture = new Date(date) > new Date(today);

            return (
              <button
                key={date}
                onClick={() => !isFuture && onToggle(habit.id, date)}
                disabled={isFuture}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                  isCompleted
                    ? `bg-gradient-to-br ${cat.color} text-white shadow-sm`
                    : isToday
                    ? 'border-2 border-indigo-300 bg-indigo-50 hover:bg-indigo-100'
                    : isFuture
                    ? 'bg-slate-50 opacity-30'
                    : 'bg-slate-100 hover:bg-slate-200'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-300" />
                )}
              </button>
            );
          })}
        </div>

        {/* Delete button */}
        <button
          onClick={() => setShowDelete(!showDelete)}
          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Delete confirmation */}
      <AnimatePresence>
        {showDelete && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                {habit.twoMinuteVersion && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    2 мин: {habit.twoMinuteVersion}
                  </span>
                )}
              </div>
              <button
                onClick={() => { onDelete(habit.id); setShowDelete(false); }}
                className="px-3 py-1 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition-colors"
              >
                Удалить
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ==================== ADD HABIT FORM ====================
function AddHabitForm({ onAdd, habits }: { onAdd: (h: any) => void; habits: Habit[] }) {
  const [name, setName] = useState('');
  const [identity, setIdentity] = useState('');
  const [category, setCategory] = useState<Habit['category']>('health');
  const [twoMinute, setTwoMinute] = useState('');
  const [stackAfter, setStackAfter] = useState('');
  const [icon, setIcon] = useState('🎯');
  const [step, setStep] = useState(0);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      identity: identity.trim() || `Я — человек, который ${name.toLowerCase()}`,
      category,
      twoMinuteVersion: twoMinute.trim() || name.trim(),
      stackAfter: stackAfter.trim() || undefined,
      color: CATEGORIES[category].color,
      icon,
    });
  };

  const steps = [
    // Step 0: Identity
    {
      title: 'Начни с идентичности',
      subtitle: 'Не ставь цель — стань человеком',
      content: (
        <div className="space-y-4">
          <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
            <p className="text-sm text-indigo-700 font-medium mb-1">💡 Принцип из книги:</p>
            <p className="text-sm text-indigo-600">
              «Изменения идентичности — это компас для ваших привычек. Спросите себя: кем я хочу стать?»
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Какую привычку хотите сформировать?
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Например: читать книги"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Кем вы хотите стать? (Я — человек, который...)
            </label>
            <input
              type="text"
              value={identity}
              onChange={e => setIdentity(e.target.value)}
              placeholder="Я — человек, который читает каждый день"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Категория</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(CATEGORIES).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => setCategory(key as Habit['category'])}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    category === key
                      ? `${val.border} ${val.bg} ${val.text}`
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl">{val.emoji}</span>
                  <p className="text-xs mt-1 font-medium">{val.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Иконка</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(i => (
                <button
                  key={i}
                  onClick={() => setIcon(i)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${
                    icon === i ? 'bg-indigo-100 ring-2 ring-indigo-400 scale-110' : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    // Step 1: Make it easy (2-minute rule)
    {
      title: 'Сделай это простым',
      subtitle: 'Правило 2 минут',
      content: (
        <div className="space-y-4">
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <p className="text-sm text-green-700 font-medium mb-1">💡 Правило 2 минут:</p>
            <p className="text-sm text-green-600">
              «Любая привычка должна быть уменьшена до двухминутной версии. Начни с малого, что легко выполнить.»
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <p className="text-sm font-medium text-slate-700">Примеры:</p>
            <div className="grid gap-2 text-sm">
              <div className="flex items-center gap-2">
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <span className="text-slate-500">«Бегать каждый день»</span>
                <span className="text-slate-300">→</span>
                <span className="text-green-600 font-medium">«Надеть кроссовки»</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <span className="text-slate-500">«Читать 30 минут»</span>
                <span className="text-slate-300">→</span>
                <span className="text-green-600 font-medium">«Открыть одну страницу»</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <span className="text-slate-500">«Медитировать»</span>
                <span className="text-slate-300">→</span>
                <span className="text-green-600 font-medium">«Сесть и закрыть глаза»</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Двухминутная версия «{name || 'вашей привычки'}»:
            </label>
            <input
              type="text"
              value={twoMinute}
              onChange={e => setTwoMinute(e.target.value)}
              placeholder="Что можно сделать за 2 минуты?"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all"
            />
          </div>
        </div>
      ),
    },
    // Step 2: Habit stacking
    {
      title: 'Привязка привычек',
      subtitle: 'Формула: После [текущая привычка] я [новая привычка]',
      content: (
        <div className="space-y-4">
          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
            <p className="text-sm text-purple-700 font-medium mb-1">💡 Привычки-стэкинг:</p>
            <p className="text-sm text-purple-600">
              «Свяжите новую привычку с уже существующей. Формула: "После [ТЕКУЩАЯ ПРИВЫЧКА] я [НОВАЯ ПРИВЫЧКА]"»
            </p>
          </div>

          {habits.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Привяжите к существующей привычке (необязательно):
              </label>
              <div className="grid grid-cols-2 gap-2">
                {habits.map((h: Habit) => (
                  <button
                    key={h.id}
                    onClick={() => setStackAfter(`После "${h.name}" я ${name || 'делаю новую привычку'}`)}
                    className={`p-3 rounded-xl border text-left text-sm transition-all ${
                      stackAfter.includes(h.name)
                        ? 'border-purple-300 bg-purple-50 text-purple-700'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="mr-1">{h.icon}</span>
                    <span className="font-medium">{h.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Или напишите свою формулу привязки:
            </label>
            <input
              type="text"
              value={stackAfter}
              onChange={e => setStackAfter(e.target.value)}
              placeholder="После утреннего кофе я..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none transition-all"
            />
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-lg mx-auto">
      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {steps.map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                i === step
                  ? 'bg-indigo-500 text-white scale-110'
                  : i < step
                  ? 'bg-green-500 text-white'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {i < step ? '✓' : i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={`w-8 h-0.5 ${i < step ? 'bg-green-500' : 'bg-slate-200'}`} />
            )}
          </div>
        ))}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
      >
        <h2 className="text-xl font-bold text-slate-800">{steps[step].title}</h2>
        <p className="text-sm text-slate-500 mb-4">{steps[step].subtitle}</p>
        {steps[step].content}
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <button
          onClick={() => setStep(s => Math.max(0, s - 1))}
          disabled={step === 0}
          className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-all"
        >
          Назад
        </button>
        {step < steps.length - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={step === 0 && !name.trim()}
            className="px-6 py-2 rounded-xl text-sm font-medium bg-indigo-500 text-white hover:bg-indigo-600 disabled:opacity-50 transition-all"
          >
            Далее
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!name.trim()}
            className="px-6 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200"
          >
            Создать привычку ✨
          </button>
        )}
      </div>
    </div>
  );
}

// ==================== STATS ====================
function Stats({ habits }: { habits: Habit[] }) {
  const last30 = getLast30Days();
  const totalCompletions = habits.reduce((acc, h) => acc + Object.values(h.completions).filter(Boolean).length, 0);
  const bestStreak = habits.reduce((max, h) => Math.max(max, getLongestStreak(h)), 0);
  const avgRate = habits.length > 0
    ? Math.round(habits.reduce((acc, h) => acc + getCompletionRate(h), 0) / habits.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={<Target className="w-5 h-5 text-indigo-500" />} label="Всего выполнений" value={totalCompletions} />
        <StatCard icon={<Flame className="w-5 h-5 text-orange-500" />} label="Лучшая серия" value={`${bestStreak} дн.`} />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-green-500" />} label="Средний %" value={`${avgRate}%`} />
        <StatCard icon={<Star className="w-5 h-5 text-purple-500" />} label="Привычек" value={habits.length} />
      </div>

      {/* 30-day heatmap */}
      {habits.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-bold text-slate-800 mb-4">Активность за 30 дней</h3>
          <div className="grid grid-cols-10 gap-1.5">
            {last30.map(date => {
              const completed = habits.filter(h => h.completions[date]).length;
              const ratio = habits.length > 0 ? completed / habits.length : 0;
              
              return (
                <div
                  key={date}
                  title={`${formatDate(date)}: ${completed}/${habits.length}`}
                  className={`aspect-square rounded-md transition-colors ${
                    ratio === 0 ? 'bg-slate-100' :
                    ratio < 0.3 ? 'bg-indigo-100' :
                    ratio < 0.6 ? 'bg-indigo-300' :
                    ratio < 1 ? 'bg-indigo-500' :
                    'bg-indigo-700'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
            <span>Меньше</span>
            <div className="flex gap-0.5">
              <div className="w-3 h-3 rounded-sm bg-slate-100" />
              <div className="w-3 h-3 rounded-sm bg-indigo-100" />
              <div className="w-3 h-3 rounded-sm bg-indigo-300" />
              <div className="w-3 h-3 rounded-sm bg-indigo-500" />
              <div className="w-3 h-3 rounded-sm bg-indigo-700" />
            </div>
            <span>Больше</span>
          </div>
        </div>
      )}

      {/* Individual habit stats */}
      {habits.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-slate-800">Статистика по привычкам</h3>
          {habits.map(habit => {
            const rate = getCompletionRate(habit);
            const streak = getStreak(habit);
            const longest = getLongestStreak(habit);
            const cat = CATEGORIES[habit.category as keyof typeof CATEGORIES];

            return (
              <div key={habit.id} className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span>{habit.icon}</span>
                    <span className="font-medium text-slate-800">{habit.name}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${cat.bg} ${cat.text}`}>
                    {rate}% за 30 дн.
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${rate}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full bg-gradient-to-r ${cat.color}`}
                  />
                </div>

                <div className="flex gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Flame className="w-3 h-3 text-orange-400" />
                    Серия: {streak} дн.
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-3 h-3 text-purple-400" />
                    Рекорд: {longest} дн.
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {habits.length === 0 && (
        <div className="text-center py-12">
          <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Добавьте привычки, чтобы увидеть статистику</p>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs text-slate-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

// ==================== PHILOSOPHY ====================
function Philosophy() {
  const principles = [
    {
      law: '1-й закон: Сделать очевидным',
      icon: '👁',
      color: 'from-blue-500 to-cyan-500',
      tactics: [
        'Используйте намерение: «Я буду [ДЕЙСТВИЕ] в [ВРЕМЯ] в [МЕСТО]»',
        'Подготовьте окружение — сделайте подсказки видимыми',
        'Ведите трекер привычек — сам факт отслеживания является подсказкой',
      ],
    },
    {
      law: '2-й закон: Сделать привлекательным',
      icon: '🧲',
      color: 'from-purple-500 to-pink-500',
      tactics: [
        'Привязайте привычку к приятному действию',
        'Присоединитесь к группе, где желаемое поведение — норма',
        'Создайте ритуал, который настраивает на действие',
      ],
    },
    {
      law: '3-й закон: Сделать простым',
      icon: '⚡',
      color: 'from-green-500 to-emerald-500',
      tactics: [
        'Правило 2 минут: начните с версии, которая занимает менее 2 минут',
        'Уменьшайте трение — подготовьте всё заранее',
        'Автоматизируйте: используйте технологии для закрепления',
      ],
    },
    {
      law: '4-й закон: Сделать удовлетворяющим',
      icon: '🏆',
      color: 'from-amber-500 to-orange-500',
      tactics: [
        'Используйте визуальный трекер — зачёркивание дней даёт удовлетворение',
        '«Не пропускай дважды» — если пропустили, вернитесь немедленно',
        'Награждайте себя за серии, но награда не должна противоречить цели',
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-2">Философия атомных привычек</h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          «Вы не поднимаетесь до уровня своих целей. Вы опускаетесь до уровня своих систем.»
          <br /><br />
          Не фокусируйтесь на том, чего хотите достичь. Фокусируйтесь на том, кем хотите стать.
          Каждая привычка — это голос за тип человека, которым вы хотите быть.
        </p>
      </div>

      {/* 1% better */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
        <div className="flex items-start gap-3">
          <div className="text-3xl">📈</div>
          <div>
            <h3 className="font-bold text-slate-800">1% лучше каждый день</h3>
            <p className="text-sm text-slate-600 mt-1">
              Если вы становитесь на 1% лучше каждый день в течение года, вы станете в 37 раз лучше к концу года.
              И наоборот — если становитесь на 1% хуже каждый день, вы приблизитесь к нулю.
            </p>
            <div className="mt-3 flex items-center gap-4 text-xs">
              <div className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg font-medium">
                1.01^365 = 37.78
              </div>
              <div className="bg-red-100 text-red-700 px-3 py-1.5 rounded-lg font-medium">
                0.99^365 = 0.03
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Laws */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 text-center">Четыре закона изменения поведения</h3>
        {principles.map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
          >
            <div className={`bg-gradient-to-r ${p.color} p-4 text-white`}>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{p.icon}</span>
                <h4 className="font-bold">{p.law}</h4>
              </div>
            </div>
            <div className="p-4 space-y-2">
              {p.tactics.map((t, j) => (
                <div key={j} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{t}</span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Identity section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
          <Target className="w-5 h-5 text-indigo-500" />
          Три уровня изменений
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-sm">3</div>
            <div>
              <p className="font-medium text-slate-800 text-sm">Результаты</p>
              <p className="text-xs text-slate-500">Что вы получаете (похудеть, опубликовать книгу)</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-indigo-200 flex items-center justify-center text-sm">2</div>
            <div>
              <p className="font-medium text-slate-800 text-sm">Процессы</p>
              <p className="text-xs text-slate-500">Что вы делаете (тренировки, написание)</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-xl border border-indigo-200">
            <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-bold">1</div>
            <div>
              <p className="font-medium text-indigo-800 text-sm">Идентичность</p>
              <p className="text-xs text-indigo-600">Во что вы верите, кем вы являетесь</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3 text-center">
          Начните с идентичности. «Я — бегун», а не «Я хочу пробежать марафон».
        </p>
      </div>

      {/* Quote */}
      <div className="text-center py-6">
        <p className="text-lg italic text-slate-600">
          «Успех — это не цель. Это образ жизни. Это система. Это цикл бесконечного совершенствования.»
        </p>
        <p className="text-sm text-slate-400 mt-2">— Джеймс Клир</p>
      </div>
    </div>
  );
}

export default App;
