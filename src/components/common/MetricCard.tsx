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
      className={`relative overflow-hidden rounded-xl border p-4 sm:p-5 transition-all duration-200 flex flex-col justify-between ${
        accent
          ? 'shadow-sm'
          : ''
      }`}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: accent ? 'var(--accent-border)' : 'var(--border-subtle)',
        boxShadow: 'var(--card-shadow)'
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-xs font-bold uppercase tracking-wider block truncate"
          style={{ color: 'var(--text-muted)' }}
        >
          {title}
        </span>
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-primary)'
          }}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div
          className={`text-xl sm:text-2xl font-extrabold tracking-tight ${
            isUnavailable ? 'text-sm font-normal italic opacity-60' : ''
          }`}
          style={{ color: 'var(--text-primary)' }}
        >
          {displayValue}
        </div>

        {trend && !isUnavailable && <TrendBadge trend={trend} />}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {subtitle}
        </p>
      )}
    </div>
  );
};
