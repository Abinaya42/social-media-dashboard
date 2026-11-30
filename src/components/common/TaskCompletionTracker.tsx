import React from 'react';
import { DailyTask } from '../../types';
import { Plus, CalendarCheck2 } from 'lucide-react';

interface Props {
  tasks: DailyTask[];
  onToggleTask?: (taskId: string) => void;
  isAdmin?: boolean;
  onAddTask?: () => void;
}

export const TaskCompletionTracker: React.FC<Props> = ({
  tasks,
  onToggleTask,
  isAdmin = false,
  onAddTask
}) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
  const overdue = tasks.filter((t) => t.status === 'OVERDUE').length;
  const pending = tasks.filter((t) => t.status === 'PENDING').length;

  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-emerald-50 text-emerald-700 border border-emerald-300">
              <CalendarCheck2 className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900">
              Daily Publishing Cadence & Target Milestones
            </h3>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider border font-mono tabular-nums ${
                percentage === 100
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : overdue > 0
                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                  : 'bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              {percentage}% Complete
            </span>
          </div>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            Real-time daily publishing tracking and milestone status across accounts.
          </p>
        </div>

        {isAdmin && onAddTask && (
          <button
            onClick={onAddTask}
            className="btn-green text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Task</span>
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="h-2 w-full overflow-hidden rounded-full border border-slate-200 bg-slate-100">
          <div
            className="h-full transition-all duration-300 rounded-full bg-emerald-600"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Status Counts - Tabular Numbers */}
        <div className="flex flex-wrap items-center justify-between text-xs font-semibold gap-3 text-slate-600 font-mono tabular-nums">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-sans">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>Completed: <strong className="text-slate-900 font-mono">{completed}</strong></span>
            </span>
            <span className="flex items-center gap-1.5 font-sans">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Pending: <strong className="text-slate-900 font-mono">{pending}</strong></span>
            </span>
            {overdue > 0 && (
              <span className="flex items-center gap-1.5 text-rose-600 font-sans">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                <span>Overdue: <strong className="text-rose-700 font-mono">{overdue}</strong></span>
              </span>
            )}
          </div>

          <div className="text-slate-500 font-sans text-[11px]">
            Total Monitored Tasks: <strong className="text-slate-900 font-mono">{total}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
