import React, { useState } from 'react';
import { SocialAccount } from '../../types';
import { calculateAccountHealth } from '../../services/healthService';
import {
  ExternalLink,
  CheckCircle2,
  XCircle,
  PlaySquare,
  Camera,
  Share2,
  AlertTriangle,
  HelpCircle,
  Clock
} from 'lucide-react';

interface Props {
  account: SocialAccount;
  onSelectAccount: (account: SocialAccount) => void;
}

export const CeoSketchAccountBox: React.FC<Props> = ({ account, onSelectAccount }) => {
  const { box1, box2 } = calculateAccountHealth(account);

  const isBox1Green = box1.status === 'GREEN';
  const isBox1Red = box1.status === 'RED';
  const isBox1Grey = box1.status === 'GREY';

  const isBox2Green = box2.status === 'GREEN';
  const isBox2Red = box2.status === 'RED';
  const isBox2Grey = box2.status === 'GREY';

  const isYouTube = account.platformName.toLowerCase().includes('youtube');
  const hasPostedToday = (account.todayPosts ?? 0) > 0;

  // Active hover tooltip key
  const [hoveredBadge, setHoveredBadge] = useState<string | null>(null);

  const handleExternalClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isYouTube) {
      let targetUrl = account.publicUrl;
      if (!targetUrl || targetUrl.trim() === '' || (targetUrl.includes('YouTube') && !targetUrl.startsWith('http'))) {
        if (account.channelId) {
          targetUrl = `https://www.youtube.com/channel/${account.channelId}`;
        }
      }
      if (targetUrl && targetUrl.startsWith('http')) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        alert(`Cannot open YouTube: Check channel ID ${account.channelId || ''}`);
      }
    } else if (account.platformName.toLowerCase().includes('instagram')) {
      const targetUrl = account.publicUrl;
      if (targetUrl && targetUrl.startsWith('https://www.instagram.com/') && !targetUrl.includes('/reel/')) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        alert('Instagram profile link requires verification.');
      }
    } else {
      if (account.publicUrl && account.publicUrl.startsWith('http')) {
        window.open(account.publicUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const getPlatformIcon = () => {
    if (isYouTube) {
      return <PlaySquare className="w-5 h-5 text-rose-600" />;
    }
    if (account.platformName.toLowerCase().includes('instagram')) {
      return <Camera className="w-5 h-5 text-emerald-600" />;
    }
    return <Share2 className="w-5 h-5 text-emerald-600" />;
  };

  return (
    <div
      onClick={() => onSelectAccount(account)}
      className="group relative cursor-pointer rounded-xl border border-slate-200 bg-white hover:border-emerald-400 hover:shadow-md transition-all duration-150 flex flex-row h-[320px] w-full overflow-hidden"
    >
      {/* LEFT / MAIN BODY OF CARD */}
      <div className="flex-1 p-4 flex flex-col justify-between h-full min-w-0 bg-white">
        {/* Account Header with Live Indicators */}
        <div>
          {/* Top Live Bar */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[10px] font-bold">
            <div className="flex items-center gap-1.5 text-emerald-700">
              <span className="pulse-dot-green" />
              <span className="uppercase tracking-wider">LIVE TELEMETRY</span>
            </div>
            <div className="flex items-center gap-1 text-slate-400 font-mono tabular-nums">
              <Clock className="w-3 h-3" />
              <span>Synced Live</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                {getPlatformIcon()}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider block truncate text-emerald-700">
                  {account.platformName} &bull; {account.categoryName}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold tracking-tight truncate text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {account.accountName}
                </h3>
              </div>
            </div>

            {/* In-Charge Person & External Link */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleExternalClick}
                title="Open official channel in new tab"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* BOX 1: PLATFORM-SPECIFIC LIFETIME METRICS */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-2.5 relative transition-all">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-emerald-600 text-white shrink-0">
                Box 1
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 truncate">
                Lifetime Metrics
              </span>
            </div>

            {/* STATUS BADGE: Green or Red */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setHoveredBadge('BOX1')}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide border flex items-center gap-1 cursor-help whitespace-nowrap ${
                  isBox1Green
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : isBox1Red
                    ? 'bg-rose-50 text-rose-800 border-rose-300'
                    : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {isBox1Red && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                {isBox1Green && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                {isBox1Grey && <HelpCircle className="w-3 h-3 text-slate-400" />}
                <span>{box1.label}</span>
              </span>

              {/* TOOLTIP */}
              {hoveredBadge === 'BOX1' && (
                <div className="absolute right-0 bottom-full mb-2 z-50 w-64 rounded-lg bg-slate-900 text-white p-3 shadow-xl text-xs text-left animate-in fade-in duration-100 border border-slate-700">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-[11px] mb-1 pb-1 border-b border-slate-700 text-emerald-400">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Box 1 Health Status</span>
                  </div>
                  <p className="font-medium text-xs leading-relaxed text-slate-200">
                    {box1.reason}
                  </p>
                  {box1.target && (
                    <div className="mt-2 pt-1.5 border-t border-slate-700 text-[11px] flex justify-between font-mono tabular-nums">
                      <span>Current: <strong>{box1.actual?.toLocaleString() ?? 'N/A'}</strong></span>
                      <span>Target: <strong className="text-emerald-400">{box1.target?.toLocaleString() ?? 'N/A'}</strong></span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Current Lifetime Data - Clean Tabular Numbers */}
          <div className="grid grid-cols-3 gap-1.5 pt-1 text-center font-mono tabular-nums">
            <div className="border-r border-slate-200 pr-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block truncate font-sans">
                {isYouTube ? 'Subscribers' : 'Followers'}
              </span>
              <span className="text-sm sm:text-base font-extrabold block leading-tight text-slate-900 mt-0.5">
                {account.lifetimeSubscribers !== null ? account.lifetimeSubscribers.toLocaleString() : 'No data'}
              </span>
              <span className="text-[9px] block truncate font-medium text-slate-400 mt-0.5 font-sans">
                {account.targets.minSubscribers ? `Tgt: ${account.targets.minSubscribers.toLocaleString()}` : 'Tgt: Unset'}
              </span>
            </div>

            <div className="border-r border-slate-200 px-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block truncate font-sans">
                {isYouTube ? 'Content' : 'Posts'}
              </span>
              <span className="text-sm sm:text-base font-extrabold block leading-tight text-slate-900 mt-0.5">
                {account.lifetimePosts !== null ? account.lifetimePosts : '0'}
              </span>
              <span className="text-[9px] block truncate font-medium text-slate-400 mt-0.5 font-sans">
                Active Fleet
              </span>
            </div>

            <div className="pl-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block truncate font-sans">
                Total Views
              </span>
              <span className="text-sm sm:text-base font-extrabold block leading-tight text-slate-900 mt-0.5">
                {account.lifetimeViews !== null ? account.lifetimeViews.toLocaleString() : '0'}
              </span>
              <span className="text-[9px] block truncate font-medium text-slate-400 mt-0.5 font-sans">
                {account.targets.minLifetimeViews ? `Tgt: ${account.targets.minLifetimeViews.toLocaleString()}` : 'Tgt: Unset'}
              </span>
            </div>
          </div>
        </div>

        {/* BOX 2: DAY UPDATES ONLY */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-2.5 relative transition-all">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-slate-700 text-white shrink-0">
                Box 2
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 truncate">
                Today's Activity
              </span>
            </div>

            {/* STATUS BADGE: Green or Red */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setHoveredBadge('BOX2')}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide border flex items-center gap-1 cursor-help whitespace-nowrap ${
                  isBox2Green
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : isBox2Red
                    ? 'bg-rose-50 text-rose-800 border-rose-300'
                    : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {isBox2Red && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                {isBox2Green && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                {isBox2Grey && <HelpCircle className="w-3 h-3 text-slate-400" />}
                <span>{box2.label}</span>
              </span>

              {/* TOOLTIP */}
              {hoveredBadge === 'BOX2' && (
                <div className="absolute right-0 bottom-full mb-2 z-50 w-64 rounded-lg bg-slate-900 text-white p-3 shadow-xl text-xs text-left animate-in fade-in duration-100 border border-slate-700">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-[11px] mb-1 pb-1 border-b border-slate-700 text-emerald-400">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Box 2 Activity Status</span>
                  </div>
                  <p className="font-medium text-xs leading-relaxed text-slate-200">
                    {box2.reason}
                  </p>
                  {isBox1Red && (
                    <div className="mt-2 text-[11px] font-bold text-rose-300 bg-rose-950 p-1.5 rounded border border-rose-700">
                      * Rule Enforced: Box 2 locked to RED because Box 1 (Lifetime) targets failed.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Today's Metrics - Clean Tabular Numbers */}
          <div className="grid grid-cols-3 gap-1.5 pt-1 text-center font-mono tabular-nums">
            <div className="border-r border-slate-200 pr-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block truncate font-sans">
                {isYouTube ? 'Content 24h' : 'Posts 24h'}
              </span>
              <span className="text-sm sm:text-base font-extrabold block leading-tight text-slate-900 mt-0.5">
                {account.todayPosts !== null ? `${account.todayPosts}` : '0'}
              </span>
              <span className="text-[9px] block truncate font-semibold text-emerald-700 mt-0.5 font-sans">
                Goal: {account.targets.dailyPostsTarget ?? 5}/d
              </span>
            </div>

            <div className="border-r border-slate-200 px-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block truncate font-sans">
                Views 24h
              </span>
              <span className="text-sm sm:text-base font-extrabold block leading-tight text-emerald-700 mt-0.5">
                {account.todayViews !== null ? account.todayViews.toLocaleString() : '0'}
              </span>
              <span className="text-[9px] block truncate font-medium text-slate-400 mt-0.5 font-sans">
                {account.targets.dailyViewsTarget ? `Tgt: ${account.targets.dailyViewsTarget.toLocaleString()}` : 'Tgt: Unset'}
              </span>
            </div>

            <div className="pl-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block truncate font-sans">
                Growth 24h
              </span>
              <span className="text-sm sm:text-base font-extrabold block leading-tight text-emerald-700 mt-0.5">
                +{account.todayGrowth ?? 0}
              </span>
              <span className="text-[9px] block truncate font-medium text-slate-400 mt-0.5 font-sans">
                {account.targets.dailyFollowerGrowthTarget ? `Goal: +${account.targets.dailyFollowerGrowthTarget}` : 'Goal: Unset'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT AUDIT WIDGET - Distinct Green / Red Status */}
      <div
        className={`w-24 sm:w-26 border-l p-3 flex flex-col items-center justify-between text-center shrink-0 transition-colors ${
          hasPostedToday
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            : 'bg-rose-50/70 border-rose-200 text-rose-900'
        }`}
      >
        <div className="flex flex-col items-center justify-center pt-2">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center mb-1.5 shadow-xs ${
              hasPostedToday
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            {hasPostedToday ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
          </div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider block">
            {hasPostedToday ? 'POSTED' : 'PENDING'}
          </span>
          <span className="text-[9px] font-bold opacity-75 block mt-0.5">
            {hasPostedToday ? 'Verified' : 'No Post'}
          </span>
        </div>

        {/* In-Charge Person Tag */}
        <div className="w-full py-1 text-center border-t border-b border-black/5">
          <span className="text-[8px] uppercase font-bold text-slate-500 block">Owner</span>
          <span className="text-[10px] font-bold block truncate max-w-full text-slate-800">
            {account.inChargePerson || 'Unassigned'}
          </span>
        </div>

        {/* Daily Goal Count */}
        <div className="pb-1 text-center font-mono tabular-nums">
          <span className="text-[8px] uppercase font-bold text-slate-500 block font-sans">Daily Goal</span>
          <span className="text-xs font-extrabold block text-slate-900">
            {account.todayPosts ?? 0} / {account.targets.dailyPostsTarget ?? 5}
          </span>
        </div>
      </div>
    </div>
  );
};
