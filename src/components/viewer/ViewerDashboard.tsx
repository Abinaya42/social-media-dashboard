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
  SlidersHorizontal,
  Play,
  Square,
  Clock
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
  isAutoSyncActive?: boolean;
  onToggleAutoSync?: () => void;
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
  lastUpdated,
  isAutoSyncActive = true,
  onToggleAutoSync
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
    <div className="space-y-6 max-w-full">
      {/* 1. DAILY INSPIRATION MOTIVATIONAL QUOTE CARD */}
      <DailyInspirationCard />

      {/* 2. PRIMARY SOCIAL FLEETS (YT & IG) OVERVIEW */}
      <TopPlatformRow accounts={accounts} />

      {/* 3. EXECUTIVE HEADER & REAL-TIME CONTROL BAR */}
      <div className="bg-[#FFFFFF] border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="pulse-dot-green" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Social Synce &bull; Live Telemetry Feed
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1 text-slate-900">
            Social Intelligence Fleet Grid
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
            Real-time cross-platform growth monitoring and automated publishing verification.
          </p>
        </div>

        {/* Action Controls: Green & Red Buttons + Timestamp */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Time Window Switcher: MONTH / QUARTER / YEAR */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1">
            {(['MONTH', 'QUARTER', 'YEAR'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeWindow(t)}
                className={`px-3 py-1 rounded-md text-xs font-bold tracking-wider uppercase transition-all ${
                  timeWindow === t
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Auto-Sync Toggle: Red when running (click to pause), Green when paused (click to start) */}
          {onToggleAutoSync && (
            <button
              onClick={onToggleAutoSync}
              className={`text-xs font-bold ${isAutoSyncActive ? 'btn-outline-red' : 'btn-outline-green'}`}
              title={isAutoSyncActive ? 'Pause Auto-Sync' : 'Resume Auto-Sync'}
            >
              {isAutoSyncActive ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                  <span>Pause Sync</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                  <span>Resume Sync</span>
                </>
              )}
            </button>
          )}

          {/* Green Sync Telemetry Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="btn-green text-xs font-bold"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Telemetry'}</span>
          </button>

          {/* Exact Synced Timestamp Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums text-slate-600">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* 4. COMPANY-WIDE HEALTH BENCHMARKS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
              Enterprise Health Governance &bull; Box 1 & Box 2 Benchmark
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline">
            Rule Enforced: Box 2 cannot be Green if Box 1 is Red
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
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
          icon={<PlaySquare className="w-4 h-4 text-rose-600" />}
        />
        <MetricCard
          title="Instagram"
          value={instagramCount}
          subtitle="Profiles"
          icon={<Camera className="w-4 h-4 text-emerald-600" />}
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

      {/* 7. FILTER & SEARCH TOOLBAR (Structured, Clean 1px border) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
              Filter & Search Fleet Properties
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-slate-600">
              {filteredAccounts.length} of {accounts.length} showing
            </span>
          </div>

          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by account name, channel ID, owner..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs sm:text-sm border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors"
            />
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* SORT BY */}
          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider mb-1 text-slate-600">
              Sort Order
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600"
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
            <label className="block text-[11px] uppercase font-bold tracking-wider mb-1 text-slate-600">
              Platform
            </label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600"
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
            <label className="block text-[11px] uppercase font-bold tracking-wider mb-1 text-slate-600">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600"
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
            <label className="block text-[11px] uppercase font-bold tracking-wider mb-1 text-slate-600">
              Subdivision
            </label>
            <select
              value={selectedSubdivision}
              onChange={(e) => setSelectedSubdivision(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600"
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
            <label className="block text-[11px] uppercase font-bold tracking-wider mb-1 text-slate-600">
              Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600"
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

      {/* 8. PURE CARD GRID LAYOUT (Stream & Marquee Fully Removed) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <LayoutGrid className="w-4 h-4 text-emerald-600" />
            <h3 className="text-base sm:text-lg font-bold uppercase tracking-wider text-slate-900">
              Account Fleet Cards Grid
            </h3>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-300">
              {filteredAccounts.length} Active Cards
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="pulse-dot-green" />
            <span>Real-time status indicators live</span>
          </div>
        </div>

        {filteredAccounts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm font-medium text-slate-500">
            No accounts match the selected filters.
          </div>
        ) : (
          /* Pure Grid: Responsive 1, 2, or 3 columns */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAccounts.map((account) => (
              <CeoSketchAccountBox
                key={`grid-account-${account.id}`}
                account={account}
                onSelectAccount={onSelectAccount}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
