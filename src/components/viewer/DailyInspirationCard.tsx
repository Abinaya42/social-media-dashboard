import React from 'react';
import { Sparkles } from 'lucide-react';

export const DailyInspirationCard: React.FC = () => {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border transition-all duration-250 p-5 sm:p-6 shadow-sm"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-subtle)'
      }}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Content */}
        <div className="flex items-start gap-4 flex-1">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
              border: '1px solid var(--accent-border)'
            }}
          >
            <Sparkles className="w-5 h-5" />
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-primary)' }}
              >
                Executive Pulse &bull; Daily Inspiration
              </span>
            </div>
            <p
              className="text-base sm:text-lg font-bold leading-relaxed"
              style={{ color: 'var(--text-primary)' }}
            >
              Turning Data Into Decisions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
