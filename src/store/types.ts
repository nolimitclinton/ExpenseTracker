export type Category =
  | 'Food' | 'Transport' | 'Shopping' | 'Bills' | 'Health' | 'Entertainment' | 'Other';

export type RecurringFrequency = 'monthly' | 'quarterly' | 'yearly';

export type ThemeMode = 'light' | 'dark' | 'system';

export type Recurring = {
  id: string;
  title: string;
  amount: number;
  category: string;
  frequency: RecurringFrequency;
  dayOfMonth?: number;     
  startDateISO: string;     
  active: boolean;
};

export type Settings = {
  monthlyBudget: number;
  warnAtRatio: number;  
  themeMode: ThemeMode;     
};

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; 
};

export type Filters = {
  category?: string;
  fromDateISO?: string;
  toDateISO?: string;
};