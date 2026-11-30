import React, { useState, useEffect } from 'react';
import { liveMetricsService, MetricDeltaEvent } from '../../services/liveMetricsService';
import { PlaySquare, Camera, X, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';

interface ToastItem {
  id: string;
  type: 'delta' | 'warning';
  title: string;
  subtitle: string;
  platform?: 'YouTube' | 'Instagram';
  severity?: 'success' | 'warning' | 'info';
  timestamp: string;
}

export const TopNotificationToast: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    // 1. Listen for live deltas
    const unsubDelta = liveMetricsService.onDelta((event: MetricDeltaEvent) => {
      const newItem: ToastItem = {
        id: event.id,
        type: 'delta',
        title: event.title,
        subtitle: `${event.accountName} • Total: ${event.total.toLocaleString()}`,
        platform: event.platform,
        severity: 'success',
        timestamp: event.timestamp
      };

      setToasts((prev) => [newItem, ...prev.slice(0, 2)]);

      // Auto dismiss after 5 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== event.id));
      }, 5000);
    });

    // 2. Listen for API warnings
    const unsubWarning = liveMetricsService.onWarning(({ type, message }) => {
      const id = `warn-${Date.now()}`;
      const newItem: ToastItem = {
        id,
        type: 'warning',
        title: type === 'quota' ? 'YouTube API Quota Limit' : 'Instagram Account Notice',
        subtitle: message,
        platform: type === 'quota' ? 'YouTube' : 'Instagram',
        severity: 'warning',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      setToasts((prev) => [newItem, ...prev.slice(0, 2)]);

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 7000);
    });

    return () => {
      unsubDelta();
      unsubWarning();
    };
  }, []);

  const handleDismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 max-w-md w-full px-4 pointer-events-none">
      {toasts.map((toast) => {
        const isWarning = toast.severity === 'warning';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 w-full p-3.5 rounded-xl shadow-xl border transition-all animate-in slide-in-from-top-4 duration-300 ${
              isWarning
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-white border-emerald-300 text-slate-900 ring-2 ring-emerald-500/10'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {isWarning ? (
                <div className="w-8 h-8 rounded-lg bg-amber-200/80 text-amber-800 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              ) : toast.platform === 'YouTube' ? (
                <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0 relative">
                  <PlaySquare className="w-4 h-4" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center shrink-0 relative">
                  <Camera className="w-4 h-4" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xs tracking-tight truncate">
                    {toast.title}
                  </span>
                  {!isWarning && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 truncate mt-0.5 font-medium">
                  {toast.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] text-slate-400 font-mono">
                {toast.timestamp}
              </span>
              <button
                onClick={() => handleDismiss(toast.id)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
