import {
  BookOpen,
  CheckSquare,
  Dumbbell,
  Layers,
  NotebookPen,
  Repeat,
  Target,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  'check-square': CheckSquare,
  wallet: Wallet,
  dumbbell: Dumbbell,
  'trending-up': TrendingUp,
  repeat: Repeat,
  target: Target,
  'book-open': BookOpen,
  'notebook-pen': NotebookPen,
};

/** Icon keys come from the catalogue API; unknown keys fall back to a generic icon. */
export function ModuleIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Layers;
  return <Icon className={className} aria-hidden />;
}
