import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, Filters, Recurring, Settings } from './types';
import { nanoid } from 'nanoid/non-secure';

const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
const daysInMonth = (y: number, m0: number) => new Date(y, m0 + 1, 0).getDate();
const monthsDiff = (a: Date, b: Date) => (a.getFullYear() - b.getFullYear()) * 12 + (a.getMonth() - b.getMonth());

type State = {
  expenses: Expense[];
  categories: string[];
  filters: Filters;

  recurrings: Recurring[];
  settings: Settings;
  lastRecurringMonthKey?: string; 
};

type Actions = {
  
  addExpense: (e: Omit<Expense, 'id'>) => void;
  editExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  addCategory: (name: string) => void;

  setFilters: (f: Filters) => void;
  clearFilters: () => void;

  addRecurring: (r: Omit<Recurring, 'id' | 'active' | 'startDateISO'> & { startDateISO?: string; active?: boolean }) => void;
  editRecurring: (id: string, updates: Partial<Recurring>) => void;
  toggleRecurring: (id: string, active?: boolean) => void;
  deleteRecurring: (id: string) => void;
  materializeRecurringForCurrentMonth: () => void;

  setMonthlyBudget: (amount: number) => void;
  setWarnAtRatio: (ratio: number) => void;
  setThemeMode: (mode: 'light'|'dark'|'system') => void;
};

export const useExpenseStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      expenses: [],
      categories: ['Food','Transport','Shopping','Bills','Health','Entertainment','Other'],
      filters: {},

      recurrings: [],
      settings: { monthlyBudget: 0, warnAtRatio: 0.8, themeMode: 'system' },
      lastRecurringMonthKey: undefined,

      addExpense: (e) =>
        set((s) => ({ expenses: [{ id: nanoid(), ...e }, ...s.expenses] })),

      editExpense: (id, updates) =>
        set((s) => ({
          expenses: s.expenses.map((x) => (x.id === id ? { ...x, ...updates } : x)),
        })),

      deleteExpense: (id) =>
        set((s) => ({ expenses: s.expenses.filter((x) => x.id !== id) })),

      addCategory: (name) =>
        set((s) =>
          s.categories.includes(name)
            ? s
            : { categories: [...s.categories, name] }
        ),

      setFilters: (f) => set(() => ({ filters: f })),
      clearFilters: () => set(() => ({ filters: {} })),

      addRecurring: (r) =>
        set((s) => {
          const rec: Recurring = {
            id: nanoid(),
            title: r.title,
            amount: r.amount,
            category: r.category,
            frequency: r.frequency,
            dayOfMonth: r.dayOfMonth ?? 1,
            startDateISO: r.startDateISO ?? new Date().toISOString(),
            active: r.active ?? true,
          };
          return { recurrings: [rec, ...s.recurrings] };
        }),

      editRecurring: (id, updates) =>
        set((s) => ({
          recurrings: s.recurrings.map((x) =>
            x.id === id ? { ...x, ...updates } : x
          ),
        })),

      toggleRecurring: (id, active) =>
        set((s) => ({
          recurrings: s.recurrings.map(r => r.id === id ? { ...r, active: active ?? !r.active } : r),
        })),

      deleteRecurring: (id) =>
        set((s) => ({ recurrings: s.recurrings.filter(r => r.id !== id) })),

      materializeRecurringForCurrentMonth: () => {
        const s = get();
        const now = new Date();
        const thisKey = monthKey(now);
        if (s.lastRecurringMonthKey === thisKey) return; 

        const y = now.getFullYear();
        const m0 = now.getMonth();
        const thisMonthDays = daysInMonth(y, m0);

        const toAdd: Expense[] = [];
        for (const r of s.recurrings) {
          if (!r.active) continue;
          const start = new Date(r.startDateISO);
          if (monthsDiff(now, start) < 0) continue; 

          const mdiff = monthsDiff(now, start);

          const dueMonthly = r.frequency === 'monthly';
          const dueQuarterly = r.frequency === 'quarterly' && mdiff % 3 === 0;
          const dueYearly = r.frequency === 'yearly' && now.getMonth() === start.getMonth();

          if (!(dueMonthly || dueQuarterly || dueYearly)) continue;

          const day = Math.min(r.dayOfMonth ?? start.getDate() ?? 1, thisMonthDays);
          const dueDate = new Date(y, m0, day);

          const e: Expense = {
            id: nanoid(),
            title: r.title,
            amount: r.amount,
            category: r.category,
            date: dueDate.toISOString(),
          };
          toAdd.push(e);
        }

        if (toAdd.length) {
          set({ expenses: [...toAdd, ...s.expenses], lastRecurringMonthKey: thisKey });
        } else {
          set({ lastRecurringMonthKey: thisKey });
        }
      },

      setMonthlyBudget: (amount) =>
        set((s) => ({ settings: { ...s.settings, monthlyBudget: Math.max(0, amount) } })),
      setWarnAtRatio: (ratio) =>
        set((s) => ({ settings: { ...s.settings, warnAtRatio: Math.min(1, Math.max(0.5, ratio)) } })),
      setThemeMode: (mode: 'light'|'dark'|'system') =>
        set((s) => ({ settings: { ...s.settings, themeMode: mode } })),
    }),
    {
      name: 'expense-tracker-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 3, 
      migrate: (persisted: any, from) => {
       
          return {
            ...persisted,
            recurrings: persisted.recurrings ?? [],
            settings: persisted.settings ?? { monthlyBudget: 0, warnAtRatio: 0.8 ,themeMode: 'system'},
            lastRecurringMonthKey: persisted.lastRecurringMonthKey ?? undefined,
          };
        }
       
    }
  )
);