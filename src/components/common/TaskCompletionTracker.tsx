import React from 'react';
import { DailyTask } from '../../types';
import { Plus } from 'lucide-react';

interface Props {
  tasks: DailyTask[];
  onToggleTask?: (taskId: string) => void;
  isAdmin?: boolean;
  onAddTask?: () => void;
}

export const TaskCompletionTracker: React.FC<Props> = ({
  tasks,
  isAdmin = false,
  onAddTask
}) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
  const overdue = tasks.filter((t) => t.status === 'OVERDUE').length;
  const pending = tasks.filter((t) => t.status === 'PENDING').length;

  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="bg-white border border-[#D7E2D7] rounded p-3.5 shadow-xs font-mono-nums">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5 pb-2 border-b border-[#E3ECE3]">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.2 rounded bg-slate-900 text-white font-bold text-[10px]">
            TASK:LOG
          </span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            DAILY PUBLISHING DISPATCH CADENCE & MILESTONE REGISTER
          </h3>
          <span
            className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
              percentage === 100
                ? 'bg-[#F0FDF4] text-[#15803D] border-[#86EFAC]'
                : overdue > 0
                ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FCA5A5]'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {percentage}% DISPATCHED
          </span>
        </div>

        {isAdmin && onAddTask && (
          <button
            onClick={onAddTask}
            className="btn-tactile-green text-[11px]"
          >
            <Plus className="w-3 h-3" />
            <span>NEW DISPATCH RECORD</span>
          </button>
        )}
      </div>

      {/* Progress Bar & Ledger Counts */}
      <div className="space-y-2">
        <div className="h-1.5 w-full overflow-hidden rounded bg-slate-100 border border-[#D7E2D7]">
          <div
            className="h-full bg-[#15803D] transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 gap-3 pt-0.5">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#15803D]" />
              <span>COMPLETED: <strong className="text-slate-900">{completed}</strong></span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>PENDING: <strong className="text-slate-900">{pending}</strong></span>
            </span>
            {overdue > 0 && (
              <span className="flex items-center gap-1.5 text-[#DC2626]">
                <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                <span>OVERDUE: <strong>{overdue}</strong></span>
              </span>
            )}
          </div>

          <div className="text-[10px] text-slate-400">
            TOTAL MONITORED UNITS: <strong className="text-slate-800">{total}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
