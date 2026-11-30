import React from 'react';
import { Sparkles } from 'lucide-react';

export const DailyInspirationCard: React.FC = () => {
  return (
    <div className="relative overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between gap-4">
        {/* Content */}
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-emerald-300 text-emerald-700 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>

          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                Social Synce Executive Pulse &bull; Daily Benchmark
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.2 rounded-full text-[10px] font-bold bg-white text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Feed
              </span>
            </div>
            <p className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
              Turning Data Into Decisions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
