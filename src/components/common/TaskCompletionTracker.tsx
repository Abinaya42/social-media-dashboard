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
    <div
      className="rounded-2xl border p-5 sm:p-6 transition-all duration-200"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--card-shadow)'
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)'
              }}
            >
              <CalendarCheck2 className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Daily Publishing & Target Milestone Tracker
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                percentage === 100
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : overdue > 0
                  ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
                  : 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20'
              }`}
            >
              {percentage}% Complete
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
            Real-time daily publishing cadence and target milestone progress across social operations
          </p>
        </div>

        {isAdmin && onAddTask && (
          <button
            onClick={onAddTask}
            className="btn-primary text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-3">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full border"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div
            className="h-full transition-all duration-500 rounded-full"
            style={{
              width: `${percentage}%`,
              background: 'linear-gradient(90deg, #10B981, #34D399)'
            }}
          />
        </div>

        {/* Status Counts */}
        <div className="flex flex-wrap items-center justify-between text-xs sm:text-sm font-semibold gap-3">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span style={{ color: 'var(--text-muted)' }}>Completed:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{completed}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span style={{ color: 'var(--text-muted)' }}>Pending:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{pending}</strong>
            </span>
            {overdue > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span style={{ color: 'var(--text-muted)' }}>Overdue:</span>
                <strong className="text-rose-600 dark:text-rose-400">{overdue}</strong>
              </span>
            )}
          </div>

          <div style={{ color: 'var(--text-muted)' }}>
            Total Milestones: <strong style={{ color: 'var(--text-primary)' }}>{total}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
