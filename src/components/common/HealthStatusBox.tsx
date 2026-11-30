import React from 'react';
import { HealthBoxResult } from '../../types';
import { ShieldCheck, AlertTriangle, HelpCircle } from 'lucide-react';

interface Props {
  boxNumber: 1 | 2;
  title: string;
  subtitle: string;
  result: HealthBoxResult;
  className?: string;
}

export const HealthStatusBox: React.FC<Props> = ({
  boxNumber,
  title,
  subtitle,
  result,
  className = ''
}) => {
  const isGreen = result.status === 'GREEN';
  const isRed = result.status === 'RED';
  const isGrey = result.status === 'GREY';

  const badgeColor = isGreen
    ? 'bg-[#F0FDF4] text-[#15803D] border-[#86EFAC]'
    : isRed
    ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FCA5A5]'
    : 'bg-slate-100 text-slate-700 border-slate-300';

  const cardBorder = isGreen
    ? 'border-[#86EFAC]'
    : isRed
    ? 'border-[#FCA5A5]'
    : 'border-[#D7E2D7]';

  return (
    <div
      className={`rounded border bg-white p-3.5 flex flex-col justify-between shadow-xs font-mono-nums ${cardBorder} ${className}`}
    >
      <div>
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2 border-b border-[#E3ECE3]">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold bg-slate-900 text-white">
                BENCHMARK 0{boxNumber}
              </span>
              <span className="text-[11px] font-bold uppercase text-slate-600">
                {title}
              </span>
            </div>
            <p className="text-xs font-extrabold text-slate-900 mt-0.5 font-sans">
              {subtitle}
            </p>
          </div>

          {/* Compliance Stamp */}
          <div
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold border uppercase shrink-0 self-start ${badgeColor}`}
          >
            {isGreen && <ShieldCheck className="w-3 h-3 text-[#15803D]" />}
            {isRed && <AlertTriangle className="w-3 h-3 text-[#DC2626]" />}
            {isGrey && <HelpCircle className="w-3 h-3 text-slate-400" />}
            <span>{result.label}</span>
          </div>
        </div>

        {/* Tabular Comparison Grid */}
        {(result.actual !== undefined || result.target !== undefined) && (
          <div className="grid grid-cols-2 gap-3 py-2.5 my-2 border-b border-[#E3ECE3] text-center">
            <div className="border-r border-[#E3ECE3] pr-2">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                ACTUAL MEASURED
              </span>
              <span className="text-base font-extrabold text-slate-900 block mt-0.5">
                {result.actual !== null && result.actual !== undefined
                  ? typeof result.actual === 'number'
                    ? result.actual.toLocaleString()
                    : result.actual
                  : 'N/A'}
              </span>
            </div>
            <div className="pl-2">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                TARGET BENCHMARK
              </span>
              <span className="text-base font-extrabold text-[#15803D] block mt-0.5">
                {result.target !== null && result.target !== undefined
                  ? typeof result.target === 'number'
                    ? result.target.toLocaleString()
                    : result.target
                  : 'UNSET'}
              </span>
            </div>
          </div>
        )}

        {/* Operational Reason */}
        <p className="text-[11px] font-medium leading-relaxed text-slate-600 mt-1 font-sans">
          {result.reason}
        </p>
      </div>

      {boxNumber === 2 && (
        <div className="mt-2.5 pt-1.5 border-t border-[#E3ECE3] flex items-center justify-between text-[10px] text-slate-400">
          <span>* MANDATORY: Box 2 locked to RED if Box 1 fails targets</span>
          <span className="font-bold text-[#15803D]">ENFORCED</span>
        </div>
      )}
    </div>
  );
};
