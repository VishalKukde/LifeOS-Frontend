'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { STATUS_LABEL, TASK_STATUSES, type TaskStatus } from '@/modules/tasks/tasks.api';

const COLORS: Record<TaskStatus, string> = {
  todo: '#a3a3a3',
  in_progress: '#4f46e5',
  completed: '#059669',
};

/** Donut of tasks by status. The legend doubles as a text alternative to the colours. */
export function StatusChart({ counts }: { counts: Record<TaskStatus, number> }) {
  const data = TASK_STATUSES.map((s) => ({ key: s, name: STATUS_LABEL[s], value: counts[s] }));
  const total = data.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return <p className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">No tasks to chart yet.</p>;
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-8">
      <div className="h-48 w-48 shrink-0" role="img" aria-label={`Tasks by status: ${data.map((d) => `${d.name} ${d.value}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data.filter((d) => d.value > 0)} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="none">
              {data.filter((d) => d.value > 0).map((d) => (
                <Cell key={d.key} fill={COLORS[d.key]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.key} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS[d.key] }} aria-hidden />
              {d.name}
            </span>
            <span className="font-medium tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
