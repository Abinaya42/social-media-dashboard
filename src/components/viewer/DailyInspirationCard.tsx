import React from 'react';

export const DailyInspirationCard: React.FC = () => {
  return (
    <div className="rounded border border-[#B3C7B3] bg-[#F6F9F6] p-3 sm:p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#15803D] bg-[#F0FDF4] text-[#15803D] font-mono-nums font-bold text-xs">
            DIR
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono-nums font-bold uppercase tracking-wider text-[#15803D]">
                SOCIAL SYNCE OPERATIONAL DIRECTIVE // PULSE 01
              </span>
              <span className="text-[9px] font-mono-nums px-1.5 py-0.2 rounded border border-[#86EFAC] bg-white text-slate-700 font-bold">
                MANDATORY STANDARD
              </span>
            </div>
            <p className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 mt-0.5">
              Turning Data Into Decisions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono-nums text-slate-500 self-start sm:self-auto border-t sm:border-t-0 pt-1.5 sm:pt-0 border-slate-200">
          <span className="ping-green-manual" />
          <span>BENCHMARK COMPLIANCE ACTIVE</span>
        </div>
      </div>
    </div>
  );
};
