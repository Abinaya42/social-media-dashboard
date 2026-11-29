import React, { useState } from 'react';
import { SocialAccount } from '../../types';
import { calculateAccountHealth } from '../../services/healthService';
import { calculateTrend } from '../../services/trendService';
import { HealthStatusBox } from '../common/HealthStatusBox';
import { MetricCard } from '../common/MetricCard';
import {
  ExternalLink,
  ArrowLeft,
  Calendar,
  Users,
  Eye,
  Video,
  TrendingUp,
  Heart,
  MessageSquare,
  Settings2
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface Props {
  account: SocialAccount;
  onBack: () => void;
  onEditInAdmin?: (account: SocialAccount) => void;
}

export const AccountDetailView: React.FC<Props> = ({ account, onBack, onEditInAdmin }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CONTENT' | 'HISTORY' | 'TARGETS'>('OVERVIEW');
  const [contentSort, setContentSort] = useState<'MOST_VIEWED' | 'LEAST_VIEWED'>('MOST_VIEWED');

  const { box1, box2 } = calculateAccountHealth(account);

  const yesterdayViews = account.history.length >= 2 ? account.history[account.history.length - 2].viewsToday : null;
  const yesterdayFollowers = account.history.length >= 2 ? account.history[account.history.length - 2].newFollowersToday : null;
  
  const viewsTrend = calculateTrend(account.todayViews, yesterdayViews, 'vs yesterday');
  const growthTrend = calculateTrend(account.todayGrowth, yesterdayFollowers, 'vs yesterday');

  // Chart data format
  const chartData = account.history.map((h) => ({
    date: h.date.slice(5),
    viewsToday: h.viewsToday,
    growth: h.newFollowersToday,
    totalViews: h.views
  }));

  const sortedContent = [...(account.topContent || [])].sort((a, b) => {
    return contentSort === 'MOST_VIEWED' ? b.views - a.views : a.views - b.views;
  });

  return (
    <div className="space-y-6">
      {/* Header & Navigation */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl border transition-all"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  account.platformName.toLowerCase().includes('youtube')
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                    : 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20'
                }`}
              >
                {account.platformName}
              </span>
              <span className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                {account.categoryName} {account.subdivisionName ? `• ${account.subdivisionName}` : ''}
              </span>
              {account.isUrlFlaggedForReview && (
                <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-300 border border-amber-500/30">
                  URL Flagged for Review
                </span>
              )}
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {account.accountName}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* In-Charge Person Badge */}
          <div
            className="px-3.5 py-1.5 rounded-xl border text-right"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <span className="block text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--text-muted)' }}>
              In-Charge Person
            </span>
            <span className="text-xs sm:text-sm font-extrabold" style={{ color: 'var(--accent-primary)' }}>
              {account.inChargePerson || 'Not Assigned'}
            </span>
          </div>

          {/* Visit link */}
          <a
            href={account.publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-xs sm:text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Visit Official Channel</span>
          </a>

          {onEditInAdmin && (
            <button
              onClick={() => onEditInAdmin(account)}
              className="btn-secondary text-xs sm:text-sm"
            >
              <Settings2 className="w-4 h-4" />
              <span>Configure Targets</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex items-center gap-2 border-b overflow-x-auto"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {(['OVERVIEW', 'CONTENT', 'HISTORY', 'TARGETS'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-xs sm:text-sm font-bold tracking-wider uppercase border-b-2 transition-all shrink-0 ${
              activeTab === tab
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent hover:text-[var(--text-primary)]'
            }`}
            style={{
              color: activeTab === tab ? 'var(--accent-primary)' : 'var(--text-muted)'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Box 1 and Box 2 Health Status */}
          <div className="space-y-3">
            <h3
              className="text-sm font-bold uppercase tracking-wider flex items-center gap-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              <TrendingUp className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span>Account Health & Benchmark Governance</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <HealthStatusBox
                boxNumber={1}
                title="Lifetime Account Health"
                subtitle="Evaluation against long-term target benchmarks"
                result={box1}
              />

              <HealthStatusBox
                boxNumber={2}
                title="Today's Performance"
                subtitle="Evaluation against daily activity and views target"
                result={box2}
              />
            </div>
          </div>

          {/* Metric Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Total Subscribers / Followers"
              value={account.lifetimeSubscribers}
              icon={<Users className="w-5 h-5" />}
              subtitle={`Min Target: ${account.targets.minSubscribers?.toLocaleString() ?? 'Unset'}`}
              trend={growthTrend}
            />

            <MetricCard
              title="Lifetime Channel Views"
              value={account.lifetimeViews}
              icon={<Eye className="w-5 h-5" />}
              subtitle={`Min Target: ${account.targets.minLifetimeViews?.toLocaleString() ?? 'Unset'}`}
            />

            <MetricCard
              title="Views Today"
              value={account.todayViews}
              icon={<Calendar className="w-5 h-5" />}
              trend={viewsTrend}
              subtitle={`Daily Target: ${account.targets.dailyViewsTarget?.toLocaleString() ?? 'Unset'}`}
              accent={true}
            />

            <MetricCard
              title="Published Content Count"
              value={account.lifetimePosts}
              icon={<Video className="w-5 h-5" />}
              subtitle={`Today published: ${account.todayPosts ?? 0} (Goal: ${account.targets.dailyPostsTarget ?? 'Unset'})`}
            />
          </div>

          {/* Interactive Chart */}
          <div
            className="rounded-2xl border p-6 transition-all duration-200"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--card-shadow)'
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-base font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
                  Daily Views History (Last 14 Days)
                </h3>
                <p className="text-xs sm:text-sm font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Historical telemetry performance stored in database snapshots
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-primary)' }} />
                  Daily Views Trend
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" opacity={0.6} />
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} tickFormatter={(val) => `${val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '12px',
                      color: 'var(--text-primary)',
                      boxShadow: 'var(--card-shadow)'
                    }}
                    itemStyle={{ color: 'var(--accent-primary)' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="viewsToday"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#emeraldGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CONTENT PERFORMANCE */}
      {activeTab === 'CONTENT' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Content Performance & Insights
            </h3>
            <div className="flex items-center gap-2 text-xs">
              <span style={{ color: 'var(--text-muted)' }}>Sort by:</span>
              <button
                onClick={() => setContentSort('MOST_VIEWED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  contentSort === 'MOST_VIEWED'
                    ? 'btn-primary'
                    : 'btn-secondary'
                }`}
              >
                Best Performing
              </button>
              <button
                onClick={() => setContentSort('LEAST_VIEWED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  contentSort === 'LEAST_VIEWED'
                    ? 'btn-primary'
                    : 'btn-secondary'
                }`}
              >
                Lowest Performing
              </button>
            </div>
          </div>

          {sortedContent.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed p-10 text-center text-sm font-medium"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)'
              }}
            >
              No individual videos/posts loaded yet. Once connected to YouTube or Instagram API, content insights will appear here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {sortedContent.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border overflow-hidden transition-all flex flex-col sm:flex-row shadow-sm hover:shadow-md"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-subtle)'
                  }}
                >
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="h-40 sm:h-auto sm:w-48 object-cover shrink-0"
                  />
                  <div className="p-5 flex flex-col justify-between flex-1">
                    <div>
                      <h4 className="text-sm sm:text-base font-bold line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                        {item.title}
                      </h4>
                      <p className="text-xs font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
                        Published: {item.publishedAt}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-5 text-xs font-bold pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                        <Eye className="w-4 h-4" />
                        <span>{item.views.toLocaleString()}</span>
                      </span>
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                        <Heart className="w-4 h-4 text-rose-500" />
                        <span>{item.likes.toLocaleString()}</span>
                      </span>
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                        <MessageSquare className="w-4 h-4" />
                        <span>{item.comments.toLocaleString()}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: HISTORY */}
      {activeTab === 'HISTORY' && (
        <div
          className="rounded-2xl border overflow-hidden shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="p-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-base font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Daily Snapshot Telemetry Log (Supabase account_metrics_daily)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead
                className="uppercase tracking-wider border-b text-xs font-bold"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)'
                }}
              >
                <tr>
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Daily Views</th>
                  <th className="py-3 px-5">Cumulative Views</th>
                  <th className="py-3 px-5">Subscribers</th>
                  <th className="py-3 px-5">Daily Growth</th>
                  <th className="py-3 px-5">Posts Published</th>
                </tr>
              </thead>
              <tbody className="divide-y font-medium" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                {account.history.slice().reverse().map((h) => (
                  <tr key={h.date} className="hover:opacity-85 transition-opacity">
                    <td className="py-3.5 px-5 font-mono text-xs opacity-75">{h.date}</td>
                    <td className="py-3.5 px-5 font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {h.viewsToday.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-5">{h.views.toLocaleString()}</td>
                    <td className="py-3.5 px-5">{h.subscribers.toLocaleString()}</td>
                    <td className="py-3.5 px-5 font-bold text-emerald-600 dark:text-emerald-400">+{h.newFollowersToday}</td>
                    <td className="py-3.5 px-5">{h.postsToday}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: TARGETS */}
      {activeTab === 'TARGETS' && (
        <div
          className="rounded-2xl border p-6 space-y-5 shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Account Target Benchmarks & Health Thresholds
            </h3>
            <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
              These thresholds determine the Box 1 and Box 2 Green/Red status for this account.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div
              className="rounded-xl p-5 border"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <h4 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
                Lifetime Benchmarks (Box 1)
              </h4>
              <ul className="space-y-3 text-xs sm:text-sm">
                <li className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Minimum Lifetime Views:</span>
                  <span className="font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {account.targets.minLifetimeViews?.toLocaleString() ?? 'Not Set'}
                  </span>
                </li>
                <li className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Minimum Subscribers / Followers:</span>
                  <span className="font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {account.targets.minSubscribers?.toLocaleString() ?? 'Not Set'}
                  </span>
                </li>
              </ul>
            </div>

            <div
              className="rounded-xl p-5 border"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <h4 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
                Daily Activity Benchmarks (Box 2)
              </h4>
              <ul className="space-y-3 text-xs sm:text-sm">
                <li className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Daily Views Target:</span>
                  <span className="font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                    {account.targets.dailyViewsTarget?.toLocaleString() ?? 'Not Set'}
                  </span>
                </li>
                <li className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Daily Posts / Videos Target:</span>
                  <span className="font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {account.targets.dailyPostsTarget ?? 'Not Set'}
                  </span>
                </li>
                <li className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Daily Follower Growth Target:</span>
                  <span className="font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {account.targets.dailyFollowerGrowthTarget ?? 'Not Set'}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
