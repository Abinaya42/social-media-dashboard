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
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
          <h2
            className="text-base sm:text-lg font-bold uppercase tracking-wider"
            style={{ color: 'var(--text-primary)' }}
          >
            Primary Social Fleets &bull; Executive Overview
          </h2>
        </div>
        <span
          className="text-xs sm:text-sm font-semibold px-3 py-1 rounded-full border"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)'
          }}
        >
          {accounts.length} Active Accounts Verified
        </span>
      </div>

      {/* Fleets Grid: YouTube & Instagram */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* YOUTUBE FLEET */}
        <div
          className="rounded-2xl border p-6 transition-all duration-200 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--card-shadow)'
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500">
                <PlaySquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  YouTube Fleet
                </h3>
                <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                  {ytAccounts.length} Verified Channels Monitored
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
              Live Fleet
            </span>
          </div>

          {/* Metric Stats Flow (No unnecessary nested boxes) */}
          <div className="grid grid-cols-2 gap-4 py-5">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider block" style={{ color: 'var(--text-muted)' }}>
                Total Subscribers
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
                {ytSubs.toLocaleString()}
              </div>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                <Users className="w-3.5 h-3.5" />
                <span>Audience Reach</span>
              </span>
            </div>

            <div>
              <span className="text-xs uppercase font-bold tracking-wider block" style={{ color: 'var(--text-muted)' }}>
                Published Content
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
                {ytPosts.toLocaleString()}
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Total Videos Active
              </span>
            </div>
          </div>

          {/* Daily Status Banner */}
          <div
            className={`rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold border ${
              ytTodayPosts > 0
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {ytTodayPosts > 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
              )}
              <span>Today: {ytTodayPosts > 0 ? `${ytTodayPosts} Published Today` : 'No Releases Published Yet'}</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-xs">
              <Eye className="w-3.5 h-3.5 opacity-70" />
              <span>{ytTodayViews.toLocaleString()} views today</span>
            </div>
          </div>
        </div>

        {/* INSTAGRAM FLEET */}
        <div
          className="rounded-2xl border p-6 transition-all duration-200 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--card-shadow)'
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-500">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Instagram Fleet
                </h3>
                <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                  {igAccounts.length} Verified Profiles Monitored
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20">
              Live Fleet
            </span>
          </div>

          {/* Metric Stats Flow */}
          <div className="grid grid-cols-2 gap-4 py-5">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider block" style={{ color: 'var(--text-muted)' }}>
                Total Followers
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
                {igFollowers.toLocaleString()}
              </div>
              <span className="text-xs font-medium text-pink-600 dark:text-pink-400 flex items-center gap-1 mt-0.5">
                <Users className="w-3.5 h-3.5" />
                <span>Follower Community</span>
              </span>
            </div>

            <div>
              <span className="text-xs uppercase font-bold tracking-wider block" style={{ color: 'var(--text-muted)' }}>
                Published Content
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
                {igPosts.toLocaleString()}
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Total Posts / Reels
              </span>
            </div>
          </div>

          {/* Daily Status Banner */}
          <div
            className={`rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold border ${
              igTodayPosts > 0
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {igTodayPosts > 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
              )}
              <span>Today: {igTodayPosts > 0 ? `${igTodayPosts} Published Today` : 'No Releases Published Yet'}</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-xs">
              <Eye className="w-3.5 h-3.5 opacity-70" />
              <span>{igTodayViews.toLocaleString()} views today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
