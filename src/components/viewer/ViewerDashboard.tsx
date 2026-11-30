import React, { useState } from 'react';
import { SocialAccount, Platform, Category, Subdivision, Department, DailyTask } from '../../types';
import { CeoSketchAccountBox } from './CeoSketchAccountBox';
import { TopPlatformRow } from './TopPlatformRow';
import { DailyInspirationCard } from './DailyInspirationCard';
import { HealthStatusBox } from '../common/HealthStatusBox';
import { TaskCompletionTracker } from '../common/TaskCompletionTracker';
import { calculateAggregateHealth, calculateAccountHealth } from '../../services/healthService';
import {
  Search,
  LayoutGrid,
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
      const matchSlot = acc.slotId?.toLowerCase().includes(q);
      if (!matchName && !matchOwner && !matchInCharge && !matchChannelId && !matchSlot) return false;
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

  // Calculate Aggregates for Ledger Summary Strip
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
    <div className="space-y-5 max-w-full font-sans">
      {/* 1. EXECUTIVE MOTTO / MANUAL DIRECTIVE PLAQUE */}
      <DailyInspirationCard />

      {/* 2. PRIMARY SOCIAL FLEETS (YT & IG) STRUCTURED WORKBENCH */}
      <TopPlatformRow accounts={accounts} />

      {/* 3. INTEGRATED STATION LEDGER SUMMARY STRIP (Replaces generic top KPI row) */}
      <div className="bg-white border border-[#D7E2D7] rounded p-0 overflow-hidden shadow-xs">
        <div className="bg-[#EDF3ED] border-b border-[#D7E2D7] px-3.5 py-1.5 flex items-center justify-between text-[11px] font-mono-nums font-bold text-slate-700">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#15803D]" />
            <span className="uppercase tracking-wider">STATION CONSOLIDATED LEDGER BALANCE // REAL-TIME SNAPSHOT</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-normal">TIMEFRAME:</span>
            <div className="flex items-center border border-[#B3C7B3] rounded bg-white overflow-hidden text-[10px]">
              {(['MONTH', 'QUARTER', 'YEAR'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeWindow(t)}
                  className={`px-2 py-0.5 font-bold uppercase transition-colors ${
                    timeWindow === t
                      ? 'bg-[#15803D] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Aligned Monospace Ledger Columns with 1px Vertical Dividers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-x divide-y sm:divide-y-0 divide-[#E3ECE3] font-mono-nums text-center text-xs">
          <div className="p-3">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Monitored</span>
            <span className="text-base font-extrabold text-slate-900 block mt-0.5">{totalAccounts} UNITS</span>
            <span className="text-[9px] text-slate-400 block font-normal mt-0.5">Active Register</span>
          </div>

          <div className="p-3">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">YouTube</span>
            <span className="text-base font-extrabold text-slate-900 block mt-0.5">{youtubeCount} CH</span>
            <span className="text-[9px] text-[#DC2626] font-bold block mt-0.5">Fleet Stream</span>
          </div>

          <div className="p-3">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Instagram</span>
            <span className="text-base font-extrabold text-slate-900 block mt-0.5">{instagramCount} PRO</span>
            <span className="text-[9px] text-[#15803D] font-bold block mt-0.5">Verified</span>
          </div>

          <div className="p-3 bg-[#F0FDF4]/50">
            <span className="text-[10px] uppercase font-bold text-[#15803D] block">Total Reach</span>
            <span className="text-base font-extrabold text-[#15803D] block mt-0.5">
              {totalFollowers >= 1000000 ? `${(totalFollowers / 1000000).toFixed(2)}M` : totalFollowers.toLocaleString()}
            </span>
            <span className="text-[9px] text-slate-500 block font-normal mt-0.5">Subscribers</span>
          </div>

          <div className="p-3">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Lifetime Views</span>
            <span className="text-base font-extrabold text-slate-900 block mt-0.5">
              {totalLifetimeViews >= 1000000 ? `${(totalLifetimeViews / 1000000).toFixed(2)}M` : totalLifetimeViews.toLocaleString()}
            </span>
            <span className="text-[9px] text-slate-400 block font-normal mt-0.5">Audience Total</span>
          </div>

          <div className="p-3 bg-[#F0FDF4]/50">
            <span className="text-[10px] uppercase font-bold text-[#15803D] block">Views 24h</span>
            <span className="text-base font-extrabold text-[#15803D] block mt-0.5">{totalViewsToday.toLocaleString()}</span>
            <span className="text-[9px] text-emerald-700 block font-bold mt-0.5">Active Cadence</span>
          </div>

          <div className="p-3">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Dispatch 24h</span>
            <span className="text-base font-extrabold text-slate-900 block mt-0.5">{totalPostsToday} POSTS</span>
            <span className="text-[9px] text-slate-400 block font-normal mt-0.5">Releases Today</span>
          </div>

          <div className="p-3">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Growth 24h</span>
            <span className="text-base font-extrabold text-emerald-700 block mt-0.5">+{totalGrowthToday.toLocaleString()}</span>
            <span className="text-[9px] text-slate-400 block font-normal mt-0.5">Net Subs Added</span>
          </div>
        </div>
      </div>

      {/* 4. BENCHMARK AUDIT ROW (Box 1 Lifetime & Box 2 Daily Fulfillment) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <HealthStatusBox
          boxNumber={1}
          title="Lifetime Organization Health"
          subtitle="Cumulative audience & view targets across registered units"
          result={box1}
        />

        <HealthStatusBox
          boxNumber={2}
          title="Daily Performance Fulfillment"
          subtitle="Today's view volume and daily publishing cadence targets"
          result={box2}
        />
      </div>

      {/* 5. TASK COMPLETION & MILESTONE REGISTER */}
      <TaskCompletionTracker tasks={tasks} />

      {/* 6. MANUAL FLEET FILTER RACK */}
      <div className="bg-white border border-[#D7E2D7] rounded p-3.5 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#E3ECE3]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#15803D]" />
            <span className="text-xs font-mono-nums font-bold uppercase tracking-wider text-slate-900">
              FILTER & SEARCH FLEET REGISTER
            </span>
            <span className="text-[10px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-[#D7E2D7] bg-[#F6F9F6] text-slate-600">
              SHOWING {filteredAccounts.length} / {accounts.length} UNITS
            </span>
          </div>

          <div className="relative min-w-[260px] flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by Slot (#01), Name, Channel ID..."
              className="w-full pl-8 pr-2.5 py-1 text-xs font-mono-nums border border-[#D7E2D7] rounded bg-white text-slate-900 focus:outline-none focus:border-[#15803D]"
            />
          </div>
        </div>

        {/* Filter Slits */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 font-mono-nums">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
              [SORT] ORDER
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full rounded border border-[#D7E2D7] bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#15803D]"
            >
              <option value="DEFAULT">Slot Sequence (Default)</option>
              <option value="TODAY_POSTS">Highest Posts Today</option>
              <option value="TODAY_VIEWS">Highest Views Today</option>
              <option value="TODAY_GROWTH">Highest Follower Growth</option>
              <option value="HEALTH">Deficit First (Red Alert)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
              [PLATFORM]
            </label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="w-full rounded border border-[#D7E2D7] bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#15803D]"
            >
              <option value="ALL">All Platforms ({accounts.length})</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
              [CATEGORY]
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded border border-[#D7E2D7] bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#15803D]"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
              [SUBDIVISION]
            </label>
            <select
              value={selectedSubdivision}
              onChange={(e) => setSelectedSubdivision(e.target.value)}
              className="w-full rounded border border-[#D7E2D7] bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#15803D]"
            >
              <option value="ALL">All Subdivisions</option>
              {subdivisions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
              [DEPARTMENT]
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full rounded border border-[#D7E2D7] bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#15803D]"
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

      {/* 7. STRUCTURED GRID OF UNIT LEDGER SLIP CARDS (No Stream, Pure Card Grid) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-[#15803D]" />
            <h3 className="text-sm font-mono-nums font-bold uppercase tracking-wider text-slate-900">
              OPERATIONAL UNIT CONTROL SLIPS
            </h3>
            <span className="text-[10px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]">
              {filteredAccounts.length} SLIPS LOADED
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-mono-nums text-slate-500">
            <span className="ping-green-manual" />
            <span>REALTIME TELEMETRY ENGAGED</span>
          </div>
        </div>

        {filteredAccounts.length === 0 ? (
          <div className="rounded border border-dashed border-[#D7E2D7] bg-white p-10 text-center text-xs font-mono-nums font-medium text-slate-500">
            NO UNIT RECORDS MATCH THE CURRENT FILTER QUERY.
          </div>
        ) : (
          /* Multi-Column Grid of Distinct Unit Slip Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredAccounts.map((account) => (
              <CeoSketchAccountBox
                key={`unit-slip-${account.id}`}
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
