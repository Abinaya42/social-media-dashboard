import React, { useState } from 'react';
import { SocialAccount, Platform, Category, Subdivision, Department, DailyTask } from '../../types';
import { CeoSketchAccountBox } from './CeoSketchAccountBox';
import { TopPlatformRow } from './TopPlatformRow';
import { DailyInspirationCard } from './DailyInspirationCard';
import { MetricCard } from '../common/MetricCard';
import { HealthStatusBox } from '../common/HealthStatusBox';
import { TaskCompletionTracker } from '../common/TaskCompletionTracker';
import { calculateAggregateHealth, calculateAccountHealth } from '../../services/healthService';
import {
  Users,
  PlaySquare,
  Camera,
  Eye,
  Calendar,
  TrendingUp,
  Video,
  Search,
  RotateCw,
  Layers,
  LayoutGrid,
  Radio,
  SlidersHorizontal
} from 'lucide-react';

interface Props {
  accounts: SocialAccount[];
  platforms: Platform[];
  categories: Category[];
  subdivisions: Subdivision[];
  departments: Department[];
  tasks: DailyTask[];
  onSelectAccount: (account: SocialAccount) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  lastUpdated: string;
}

export const ViewerDashboard: React.FC<Props> = ({
  accounts,
  platforms,
  categories,
  subdivisions,
  departments,
  tasks,
  onSelectAccount,
  onRefresh,
  isRefreshing,
  lastUpdated
}) => {
  // Filter States
  const [selectedPlatform, setSelectedPlatform] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSubdivision, setSelectedSubdivision] = useState<string>('ALL');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sort State
  const [sortBy, setSortBy] = useState<'DEFAULT' | 'TODAY_POSTS' | 'TODAY_VIEWS' | 'TODAY_GROWTH' | 'HEALTH'>('DEFAULT');

  // Time window switcher (Month / Quarter / Year)
  const [timeWindow, setTimeWindow] = useState<'MONTH' | 'QUARTER' | 'YEAR'>('MONTH');

  // Display Mode: Stream vs Grid
  const [displayMode, setDisplayMode] = useState<'STREAM' | 'GRID'>('STREAM');

  // Apply filters
  let filteredAccounts = accounts.filter((acc) => {
    if (selectedPlatform !== 'ALL' && acc.platformId !== selectedPlatform) return false;
    if (selectedCategory !== 'ALL' && acc.categoryId !== selectedCategory) return false;
    if (selectedSubdivision !== 'ALL' && acc.subdivisionId !== selectedSubdivision) return false;
    if (selectedDepartment !== 'ALL' && acc.departmentId !== selectedDepartment) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = acc.accountName.toLowerCase().includes(q);
      const matchOwner = acc.accountOwner?.toLowerCase().includes(q);
      const matchInCharge = acc.inChargePerson?.toLowerCase().includes(q);
      const matchChannelId = acc.channelId?.toLowerCase().includes(q);
      if (!matchName && !matchOwner && !matchInCharge && !matchChannelId) return false;
    }
    return true;
  });

  // Apply sorting
  filteredAccounts = [...filteredAccounts].sort((a, b) => {
    if (sortBy === 'TODAY_POSTS') {
      return (b.todayPosts ?? 0) - (a.todayPosts ?? 0);
    }
    if (sortBy === 'TODAY_VIEWS') {
      return (b.todayViews ?? 0) - (a.todayViews ?? 0);
    }
    if (sortBy === 'TODAY_GROWTH') {
      return (b.todayGrowth ?? 0) - (a.todayGrowth ?? 0);
    }
    if (sortBy === 'HEALTH') {
      const healthA = calculateAccountHealth(a);
      const healthB = calculateAccountHealth(b);
      const score = (h: any) => (h.box2.status === 'RED' ? 3 : h.box2.status === 'GREY' ? 2 : 1);
      return score(healthB) - score(healthA);
    }
    return 0;
  });

  // Calculate Aggregates
  const totalAccounts = filteredAccounts.length;
  const youtubeCount = filteredAccounts.filter((a) =>
    a.platformName.toLowerCase().includes('youtube')
  ).length;
  const instagramCount = filteredAccounts.filter((a) =>
    a.platformName.toLowerCase().includes('instagram')
  ).length;

  const totalFollowers = filteredAccounts.reduce(
    (sum, a) => sum + (a.lifetimeSubscribers || 0),
    0
  );
  const totalLifetimeViews = filteredAccounts.reduce(
    (sum, a) => sum + (a.lifetimeViews || 0),
    0
  );
  const totalViewsToday = filteredAccounts.reduce(
    (sum, a) => sum + (a.todayViews || 0),
    0
  );
  const totalPostsToday = filteredAccounts.reduce(
    (sum, a) => sum + (a.todayPosts || 0),
    0
  );
  const totalGrowthToday = filteredAccounts.reduce(
    (sum, a) => sum + (a.todayGrowth || 0),
    0
  );

  // Overall Company Health
  const { box1, box2 } = calculateAggregateHealth(filteredAccounts);

  return (
    <div className="space-y-8 max-w-full">
      {/* 1. DAILY INSPIRATION MOTIVATIONAL QUOTE CARD */}
      <DailyInspirationCard />

      {/* 2. PRIMARY SOCIAL FLEETS (YT & IG) OVERVIEW */}
      <TopPlatformRow accounts={accounts} />

      {/* 3. EXECUTIVE HEADER & TELEMETRY CONTROL BAR */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--accent-primary)' }}
            >
              Enterprise Social Intelligence &bull; Live Telemetry
            </span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1"
            style={{ color: 'var(--text-primary)' }}
          >
            Social Intelligence Fleet
          </h1>
          <p className="text-sm font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Real-time cross-platform growth analytics, automated publishing verification, and enterprise health benchmarks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Time Window Switcher: MONTH / QUARTER / YEAR */}
          <div
            className="flex items-center rounded-xl border p-1"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            {(['MONTH', 'QUARTER', 'YEAR'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeWindow(t)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all ${
                  timeWindow === t
                    ? 'shadow-sm'
                    : 'hover:text-[var(--text-primary)]'
                }`}
                style={{
                  backgroundColor: timeWindow === t ? 'var(--btn-primary-bg)' : 'transparent',
                  color: timeWindow === t ? 'var(--btn-primary-text)' : 'var(--text-secondary)'
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Sync / Refresh Button & Timestamp */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
              {lastUpdated}
            </span>
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="btn-secondary text-xs sm:text-sm font-bold"
            >
              <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} style={{ color: 'var(--accent-primary)' }} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Telemetry'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. COMPANY-WIDE BOX 1 & BOX 2 HEALTH BENCHMARKS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <h3
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: 'var(--text-secondary)' }}
            >
              Enterprise Health Governance &bull; Box 1 & Box 2 Benchmark
            </h3>
          </div>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Rule Enforced: Box 2 cannot be Green if Box 1 is Red
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <HealthStatusBox
            boxNumber={1}
            title="Lifetime Organization Health"
            subtitle="Cumulative audience & view benchmarks across monitored fleets"
            result={box1}
          />

          <HealthStatusBox
            boxNumber={2}
            title="Daily Performance Fulfillment"
            subtitle="Today's view volume and publishing cadence targets"
            result={box2}
          />
        </div>
      </div>

      {/* 5. SUMMARY KPI METRIC TILES */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        <MetricCard
          title="Monitored"
          value={totalAccounts}
          subtitle="Total accounts"
          icon={<Layers className="w-4 h-4" />}
        />
        <MetricCard
          title="YouTube"
          value={youtubeCount}
          subtitle="Channels"
          icon={<PlaySquare className="w-4 h-4 text-red-500" />}
        />
        <MetricCard
          title="Instagram"
          value={instagramCount}
          subtitle="Profiles"
          icon={<Camera className="w-4 h-4 text-pink-500" />}
        />
        <MetricCard
          title="Total Reach"
          value={totalFollowers}
          subtitle="Subscribers"
          icon={<Users className="w-4 h-4" />}
          accent={true}
        />
        <MetricCard
          title="Total Views"
          value={totalLifetimeViews}
          subtitle="Lifetime"
          icon={<Eye className="w-4 h-4" />}
        />
        <MetricCard
          title="Views Today"
          value={totalViewsToday}
          subtitle="Active 24h"
          icon={<Calendar className="w-4 h-4" />}
          accent={true}
        />
        <MetricCard
          title="Posts Today"
          value={totalPostsToday}
          subtitle="Published"
          icon={<Video className="w-4 h-4" />}
        />
        <MetricCard
          title="Daily Growth"
          value={`+${totalGrowthToday.toLocaleString()}`}
          subtitle="New followers"
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      {/* 6. TASK & TARGET COMPLETION TRACKER */}
      <TaskCompletionTracker tasks={tasks} />

      {/* 7. FILTER & SEARCH TOOLBAR (Streamlined, zero box bloat) */}
      <div
        className="rounded-2xl border p-5 transition-all duration-200 space-y-4"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Filter & Search Fleet Properties
            </span>
            <span
              className="text-xs font-semibold px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)'
              }}
            >
              {filteredAccounts.length} of {accounts.length} showing
            </span>
          </div>

          <div className="relative min-w-[280px] flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by account name, channel ID, owner..."
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm transition-all focus:outline-none border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            />
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* SORT BY */}
          <div>
            <label className="block text-xs uppercase font-bold tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Sort Order
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="DEFAULT">Default Order</option>
              <option value="TODAY_POSTS">Most Posts Today</option>
              <option value="TODAY_VIEWS">Highest Views Today</option>
              <option value="TODAY_GROWTH">Highest Follower Growth</option>
              <option value="HEALTH">Needs Attention (Red First)</option>
            </select>
          </div>

          {/* PLATFORM */}
          <div>
            <label className="block text-xs uppercase font-bold tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Platform
            </label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="ALL">All Platforms ({accounts.length})</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* CATEGORY */}
          <div>
            <label className="block text-xs uppercase font-bold tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* SUBDIVISION */}
          <div>
            <label className="block text-xs uppercase font-bold tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Subdivision
            </label>
            <select
              value={selectedSubdivision}
              onChange={(e) => setSelectedSubdivision(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="ALL">All Subdivisions</option>
              {subdivisions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* DEPARTMENT */}
          <div>
            <label className="block text-xs uppercase font-bold tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Department / Team
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 8. ACCOUNT FLEET PRESENTATION (Interactive Live Stream & Grid Options) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3
              className="text-base sm:text-lg font-bold uppercase tracking-wider flex items-center gap-2.5"
              style={{ color: 'var(--text-primary)' }}
            >
              <span>Account Properties Live Stream</span>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-primary)'
                }}
              >
                Telemetry Feed
              </span>
            </h3>
            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Hover any card to pause stream and view full analytics, or switch to grid view for a stationary layout.
            </p>
          </div>

          {/* Mode Switcher: Stream vs Grid */}
          <div
            className="flex items-center rounded-xl border p-1"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <button
              onClick={() => setDisplayMode('STREAM')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                displayMode === 'STREAM' ? 'shadow-sm' : 'hover:opacity-80'
              }`}
              style={{
                backgroundColor: displayMode === 'STREAM' ? 'var(--btn-primary-bg)' : 'transparent',
                color: displayMode === 'STREAM' ? 'var(--btn-primary-text)' : 'var(--text-secondary)'
              }}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Motion Stream</span>
            </button>
            <button
              onClick={() => setDisplayMode('GRID')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                displayMode === 'GRID' ? 'shadow-sm' : 'hover:opacity-80'
              }`}
              style={{
                backgroundColor: displayMode === 'GRID' ? 'var(--btn-primary-bg)' : 'transparent',
                color: displayMode === 'GRID' ? 'var(--btn-primary-text)' : 'var(--text-secondary)'
              }}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Full Grid</span>
            </button>
          </div>
        </div>

        {filteredAccounts.length === 0 ? (
          <div
            className="rounded-2xl border border-dashed p-12 text-center text-sm font-medium"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)'
            }}
          >
            No accounts match the selected filters.
          </div>
        ) : displayMode === 'STREAM' ? (
          <div className="space-y-6 overflow-hidden py-3">
            {/* ROW 1 STREAM: Moves RIGHT TO LEFT */}
            <div className="overflow-hidden py-2">
              <div className="animate-marquee-left gap-6">
                {[
                  ...filteredAccounts.slice(0, Math.ceil(filteredAccounts.length / 2)),
                  ...filteredAccounts.slice(0, Math.ceil(filteredAccounts.length / 2)),
                  ...filteredAccounts.slice(0, Math.ceil(filteredAccounts.length / 2))
                ].map((account, idx) => (
                  <div key={`stream-1-${account.id}-${idx}`} className="w-[380px] sm:w-[430px] shrink-0">
                    <CeoSketchAccountBox
                      account={account}
                      onSelectAccount={onSelectAccount}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* ROW 2 STREAM: Moves LEFT TO RIGHT (ALTERNATE DIRECTION) */}
            <div className="overflow-hidden py-2">
              <div className="animate-marquee-right gap-6">
                {[
                  ...filteredAccounts.slice(Math.ceil(filteredAccounts.length / 2)),
                  ...filteredAccounts.slice(Math.ceil(filteredAccounts.length / 2)),
                  ...filteredAccounts.slice(Math.ceil(filteredAccounts.length / 2))
                ].map((account, idx) => (
                  <div key={`stream-2-${account.id}-${idx}`} className="w-[380px] sm:w-[430px] shrink-0">
                    <CeoSketchAccountBox
                      account={account}
                      onSelectAccount={onSelectAccount}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* GRID VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-2">
            {filteredAccounts.map((account) => (
              <div key={`grid-${account.id}`} className="w-full">
                <CeoSketchAccountBox
                  account={account}
                  onSelectAccount={onSelectAccount}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
