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
    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
    : isRed
    ? 'bg-rose-50 text-rose-800 border-rose-300'
    : 'bg-slate-100 text-slate-700 border-slate-300';

  const cardBorder = isGreen
    ? 'border-emerald-300 hover:border-emerald-400'
    : isRed
    ? 'border-rose-300 hover:border-rose-400'
    : 'border-slate-200';

  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-white p-5 transition-all duration-150 flex flex-col justify-between shadow-xs ${cardBorder} ${className}`}
    >
      {/* Top Banner & Title */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 mb-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-300 shrink-0">
                {boxNumber}
              </span>
              <h4 className="text-[11px] font-bold tracking-wider uppercase truncate text-slate-500">
                {title}
              </h4>
            </div>
            <p className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
              {subtitle}
            </p>
          </div>

          {/* Status Badge */}
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-extrabold border tracking-wide uppercase shrink-0 self-start ${badgeColor}`}
          >
            {isGreen && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
            {isRed && <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
            {isGrey && <HelpCircle className="w-3.5 h-3.5 text-slate-400" />}
            <span>{result.label}</span>
          </div>
        </div>

        {/* Target vs Actual Display - Tabular Numbers */}
        {(result.actual !== undefined || result.target !== undefined) && (
          <div className="my-3 grid grid-cols-2 gap-4 py-2.5 border-y border-slate-100 font-mono tabular-nums">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block text-slate-500 font-sans">
                Actual Measured
              </span>
              <span className="text-lg font-extrabold tracking-tight mt-0.5 block text-slate-900">
                {result.actual !== null && result.actual !== undefined
                  ? typeof result.actual === 'number'
                    ? result.actual.toLocaleString()
                    : result.actual
                  : 'No telemetry'}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block text-slate-500 font-sans">
                Target Threshold
              </span>
              <span className="text-lg font-extrabold tracking-tight mt-0.5 block text-emerald-700">
                {result.target !== null && result.target !== undefined
                  ? typeof result.target === 'number'
                    ? result.target.toLocaleString()
                    : result.target
                  : 'Unset'}
              </span>
            </div>
          </div>
        )}

        {/* Diagnostic Reason */}
        <p className="text-xs font-medium leading-relaxed text-slate-600 mt-2">
          {result.reason}
        </p>
      </div>

      {/* Footer Rule Note */}
      {boxNumber === 2 && (
        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>* Box 2 requires Box 1 GREEN condition</span>
          <span className="font-bold text-emerald-700">Strict Verification</span>
        </div>
      )}
    </div>
  );
};
