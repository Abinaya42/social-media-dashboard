import React from 'react';
import { TrendBadge } from './TrendBadge';
import { MetricTrend } from '../../types';

interface Props {
  title: string;
  value: string | number | null;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: MetricTrend;
  accent?: boolean;
}

export const MetricCard: React.FC<Props> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  accent = false
}) => {
  const displayValue =
    value === null || value === undefined
      ? 'Not connected'
      : typeof value === 'number'
      ? value.toLocaleString()
      : value;

  const isUnavailable = value === null || value === undefined;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border p-3.5 transition-all duration-150 flex flex-col justify-between ${
        accent
          ? 'bg-emerald-50/30 border-emerald-300 shadow-xs'
          : 'bg-white border-slate-200 shadow-xs hover:border-slate-300'
      }`}
    >
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-[10px] font-extrabold uppercase tracking-wider block truncate text-slate-500 font-sans">
          {title}
        </span>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700">
          {icon}
        </div>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-1.5">
        <div
          className={`text-lg sm:text-xl font-extrabold tracking-tight font-mono tabular-nums text-slate-900 ${
            isUnavailable ? 'text-xs font-normal italic opacity-50 font-sans' : ''
          }`}
        >
          {displayValue}
        </div>

        {trend && !isUnavailable && <TrendBadge trend={trend} />}
      </div>

      {subtitle && (
        <p className="mt-1 text-[10px] font-medium text-slate-400 font-sans truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
};
