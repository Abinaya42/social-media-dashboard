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
    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
    : isRed
    ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
    : 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20';

  const cardBorder = isGreen
    ? 'border-emerald-500/30 hover:border-emerald-500/50'
    : isRed
    ? 'border-rose-500/30 hover:border-rose-500/50'
    : 'border-[var(--border-subtle)]';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-6 transition-all duration-200 flex flex-col justify-between ${cardBorder} ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        boxShadow: 'var(--card-shadow)'
      }}
    >
      {/* Top Banner & Title */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 mb-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-lg text-xs font-extrabold shrink-0"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  border: '1px solid var(--accent-border)'
                }}
              >
                {boxNumber}
              </span>
              <h4
                className="text-xs font-bold tracking-wider uppercase truncate"
                style={{ color: 'var(--text-muted)' }}
              >
                {title}
              </h4>
            </div>
            <p className="text-sm sm:text-base font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {subtitle}
            </p>
          </div>

          {/* Status Badge */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-extrabold border tracking-wide uppercase shrink-0 self-start ${badgeColor}`}
          >
            {isGreen && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
            {isRed && <AlertTriangle className="w-4 h-4 text-rose-500" />}
            {isGrey && <HelpCircle className="w-4 h-4 text-zinc-400" />}
            <span>{result.label}</span>
          </div>
        </div>

        {/* Target vs Actual Display (Simplified, no nested box cage) */}
        {(result.actual !== undefined || result.target !== undefined) && (
          <div
            className="my-4 grid grid-cols-2 gap-4 py-3 border-y"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <span className="text-xs uppercase font-bold tracking-wider block" style={{ color: 'var(--text-muted)' }}>
                Actual Measured
              </span>
              <span className="text-xl font-extrabold tracking-tight mt-0.5 block" style={{ color: 'var(--text-primary)' }}>
                {result.actual !== null && result.actual !== undefined
                  ? typeof result.actual === 'number'
                    ? result.actual.toLocaleString()
                    : result.actual
                  : 'No telemetry data'}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider block" style={{ color: 'var(--text-muted)' }}>
                Benchmark Target
              </span>
              <span
                className="text-xl font-extrabold tracking-tight mt-0.5 block"
                style={{ color: 'var(--accent-primary)' }}
              >
                {result.target !== null && result.target !== undefined
                  ? typeof result.target === 'number'
                    ? result.target.toLocaleString()
                    : result.target
                  : 'Unset'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Mandatory Reason Disclosure */}
      <div className="mt-2 text-xs sm:text-sm flex items-start gap-2 pt-2">
        <span className="font-bold shrink-0" style={{ color: 'var(--text-muted)' }}>Status Note:</span>
        <span
          className={`font-semibold ${
            isRed
              ? 'text-rose-600 dark:text-rose-300'
              : isGreen
              ? 'text-emerald-600 dark:text-emerald-300'
              : 'opacity-80'
          }`}
        >
          {result.reason}
        </span>
      </div>
    </div>
  );
};
