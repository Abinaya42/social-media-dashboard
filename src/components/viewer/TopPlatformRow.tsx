import React from 'react';
import { SocialAccount } from '../../types';
import { PlaySquare, Camera, CheckCircle2, XCircle, Users, Eye } from 'lucide-react';

interface Props {
  accounts: SocialAccount[];
}

export const TopPlatformRow: React.FC<Props> = ({ accounts }) => {
  const ytAccounts = accounts.filter((a) => a.platformName.toLowerCase().includes('youtube'));
  const igAccounts = accounts.filter((a) => a.platformName.toLowerCase().includes('instagram'));

  const ytSubs = ytAccounts.reduce((sum, a) => sum + (a.lifetimeSubscribers || 0), 0);
  const ytPosts = ytAccounts.reduce((sum, a) => sum + (a.lifetimePosts || 0), 0);
  const ytTodayPosts = ytAccounts.reduce((sum, a) => sum + (a.todayPosts || 0), 0);
  const ytTodayViews = ytAccounts.reduce((sum, a) => sum + (a.todayViews || 0), 0);

  const igFollowers = igAccounts.reduce((sum, a) => sum + (a.lifetimeSubscribers || 0), 0);
  const igPosts = igAccounts.reduce((sum, a) => sum + (a.lifetimePosts || 0), 0);
  const igTodayPosts = igAccounts.reduce((sum, a) => sum + (a.todayPosts || 0), 0);
  const igTodayViews = igAccounts.reduce((sum, a) => sum + (a.todayViews || 0), 0);

  return (
    <div className="space-y-3">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="pulse-dot-green" />
          <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900">
            Social Synce Primary Fleets &bull; Real-time Telemetry
          </h2>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md border border-emerald-300 bg-emerald-50 text-emerald-800">
          {accounts.length} Active Fleets Monitored
        </span>
      </div>

      {/* Fleets Grid: YouTube & Instagram */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* YOUTUBE FLEET */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between shadow-xs hover:border-emerald-300 transition-colors">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-600">
                <PlaySquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  YouTube Fleet
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {ytAccounts.length} Verified Channels Monitored
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE TELEMETRY
            </span>
          </div>

          {/* Metric Stats Flow - Tabular Numbers */}
          <div className="grid grid-cols-2 gap-4 py-4 font-mono tabular-nums">
            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider block text-slate-500 font-sans">
                Total Subscribers
              </span>
              <div className="text-xl sm:text-2xl font-extrabold mt-0.5 text-slate-900">
                {ytSubs.toLocaleString()}
              </div>
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 mt-0.5 font-sans">
                <Users className="w-3.5 h-3.5" />
                <span>Audience Reach</span>
              </span>
            </div>

            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider block text-slate-500 font-sans">
                Published Content
              </span>
              <div className="text-xl sm:text-2xl font-extrabold mt-0.5 text-slate-900">
                {ytPosts.toLocaleString()}
              </div>
              <span className="text-xs font-medium text-slate-500 font-sans">
                Total Videos Active
              </span>
            </div>
          </div>

          {/* Daily Status Banner - Green or Red */}
          <div
            className={`rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold border ${
              ytTodayPosts > 0
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {ytTodayPosts > 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>Today: {ytTodayPosts > 0 ? `${ytTodayPosts} Published Today` : 'Pending (No Posts Today)'}</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px] tabular-nums">
              <Eye className="w-3.5 h-3.5 opacity-70" />
              <span>{ytTodayViews.toLocaleString()} views today</span>
            </div>
          </div>
        </div>

        {/* INSTAGRAM FLEET */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between shadow-xs hover:border-emerald-300 transition-colors">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Instagram Fleet
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {igAccounts.length} Verified Profiles Monitored
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE TELEMETRY
            </span>
          </div>

          {/* Metric Stats Flow */}
          <div className="grid grid-cols-2 gap-4 py-4 font-mono tabular-nums">
            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider block text-slate-500 font-sans">
                Total Followers
              </span>
              <div className="text-xl sm:text-2xl font-extrabold mt-0.5 text-slate-900">
                {igFollowers.toLocaleString()}
              </div>
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 mt-0.5 font-sans">
                <Users className="w-3.5 h-3.5" />
                <span>Follower Community</span>
              </span>
            </div>

            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider block text-slate-500 font-sans">
                Published Content
              </span>
              <div className="text-xl sm:text-2xl font-extrabold mt-0.5 text-slate-900">
                {igPosts.toLocaleString()}
              </div>
              <span className="text-xs font-medium text-slate-500 font-sans">
                Total Posts / Reels
              </span>
            </div>
          </div>

          {/* Daily Status Banner */}
          <div
            className={`rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold border ${
              igTodayPosts > 0
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {igTodayPosts > 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>Today: {igTodayPosts > 0 ? `${igTodayPosts} Published Today` : 'Pending (No Posts Today)'}</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px] tabular-nums">
              <Eye className="w-3.5 h-3.5 opacity-70" />
              <span>{igTodayViews.toLocaleString()} views today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
