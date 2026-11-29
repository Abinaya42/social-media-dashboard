import { MetricTrend, DailyMetricSnapshot } from '../types';

/**
 * Calculates trend comparisons (today vs yesterday, last 7 days vs previous 7 days, etc.)
 */
export function calculateTrend(
  current: number | null,
  previous: number | null,
  periodLabel: string = 'vs yesterday',
  higherIsBetter: boolean = true
): MetricTrend {
  if (current === null || previous === null || previous === 0) {
    return {
      current,
      previous,
      percentageChange: null,
      direction: 'NEUTRAL',
      isPositive: true,
      periodLabel
    };
  }

  const diff = current - previous;
  const percentage = Math.round((diff / previous) * 100 * 10) / 10;

  let direction: 'UP' | 'DOWN' | 'NEUTRAL' = 'NEUTRAL';
  if (percentage > 0.1) direction = 'UP';
  else if (percentage < -0.1) direction = 'DOWN';

  const isPositive = higherIsBetter ? direction === 'UP' : direction === 'DOWN';

  return {
    current,
    previous,
    percentageChange: percentage,
    direction,
    isPositive,
    periodLabel
  };
}

/**
 * Extracts 7-day vs previous 7-day trend from history
 */
export function calculate7DayTrend(
  history: DailyMetricSnapshot[],
  metricKey: 'viewsToday' | 'newFollowersToday' | 'postsToday',
  higherIsBetter: boolean = true
): MetricTrend {
  if (!history || history.length < 14) {
    // Fallback if less than 14 days
    const currentVal = history && history.length > 0 ? history[history.length - 1][metricKey] : null;
    return calculateTrend(currentVal, null, 'vs prev 7d', higherIsBetter);
  }

  const last7 = history.slice(-7);
  const prev7 = history.slice(-14, -7);

  const sumLast7 = last7.reduce((acc, curr) => acc + (curr[metricKey] || 0), 0);
  const sumPrev7 = prev7.reduce((acc, curr) => acc + (curr[metricKey] || 0), 0);

  return calculateTrend(sumLast7, sumPrev7, 'vs prev 7d', higherIsBetter);
}
