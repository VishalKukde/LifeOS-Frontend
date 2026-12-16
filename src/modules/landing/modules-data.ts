import {
  BookOpen,
  CheckSquare,
  Dumbbell,
  NotebookPen,
  Repeat,
  Target,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export interface ModuleTeaser {
  key: string;
  name: string;
  description: string;
  icon: LucideIcon;
  /** Marketing state only. Real availability and pricing come from the module catalogue API later. */
  status: 'included' | 'coming-soon';
}

export const MODULE_TEASERS: ModuleTeaser[] = [
  { key: 'tasks', name: 'Task Tracker', description: 'Plan, prioritise and finish what matters, with projects, due dates and progress stats.', icon: CheckSquare, status: 'included' },
  { key: 'expenses', name: 'Expense Tracker', description: 'See where your money goes and keep spending on track.', icon: Wallet, status: 'coming-soon' },
  { key: 'fitness', name: 'Fitness Tracker', description: 'Log workouts and watch your consistency build.', icon: Dumbbell, status: 'coming-soon' },
  { key: 'investments', name: 'Investment Tracker', description: 'Keep every holding and its performance in one view.', icon: TrendingUp, status: 'coming-soon' },
  { key: 'habits', name: 'Habit Tracker', description: 'Build routines and protect your streaks.', icon: Repeat, status: 'coming-soon' },
  { key: 'goals', name: 'Goals Tracker', description: 'Turn big ambitions into milestones you can measure.', icon: Target, status: 'coming-soon' },
  { key: 'learning', name: 'Learning Tracker', description: 'Track courses, books and skills as you grow.', icon: BookOpen, status: 'coming-soon' },
  { key: 'journal', name: 'Journal & Notes', description: 'A private place for thoughts, ideas and reflection.', icon: NotebookPen, status: 'coming-soon' },
];
