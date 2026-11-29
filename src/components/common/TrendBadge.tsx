import React from 'react';
import { MetricTrend } from '../../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface Props {
  trend: MetricTrend;
  className?: string;
  showPeriod?: boolean;
}

export const TrendBadge: React.FC<Props> = ({
  trend,
  className = '',
  showPeriod = true
}) => {
  if (trend.percentageChange === null) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium opacity-60 ${className}`}>
        <Minus className="w-3 h-3" />
        <span>No history</span>
      </span>
    );
  }

  const isUp = trend.direction === 'UP';
  const isDown = trend.direction === 'DOWN';
  const isNeutral = trend.direction === 'NEUTRAL';

  const colorClass = isNeutral
    ? 'text-zinc-600 dark:text-zinc-400 bg-zinc-500/10 border-zinc-500/20'
    : trend.isPositive
    ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/25'
    : 'text-rose-700 dark:text-rose-300 bg-rose-500/10 border-rose-500/25';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border transition-colors ${colorClass} ${className}`}
      title={`Previous: ${trend.previous?.toLocaleString() ?? 'N/A'}`}
    >
      {isUp && <TrendingUp className="w-3.5 h-3.5" />}
      {isDown && <TrendingDown className="w-3.5 h-3.5" />}
      {isNeutral && <Minus className="w-3.5 h-3.5" />}
      <span>
        {isUp ? '+' : ''}
        {trend.percentageChange}%
      </span>
      {showPeriod && <span className="text-[11px] font-medium opacity-75">({trend.periodLabel})</span>}
    </span>
  );
};
