import React, { useState } from 'react';
import { SocialAccount } from '../../types';
import { calculateAccountHealth } from '../../services/healthService';
import {
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  HelpCircle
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

  const getPlatformTag = () => {
    if (isYouTube) {
      return (
        <span className="text-[10px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-rose-300 bg-rose-50 text-rose-700">
          YT:FLEET
        </span>
      );
    }
    if (account.platformName.toLowerCase().includes('instagram')) {
      return (
        <span className="text-[10px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]">
          IG:FLEET
        </span>
      );
    }
    return (
      <span className="text-[10px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-slate-300 bg-slate-50 text-slate-700">
        WEB:FLEET
      </span>
    );
  };

  return (
    <div
      onClick={() => onSelectAccount(account)}
      className="ledger-slip group cursor-pointer flex flex-row h-[325px] w-full overflow-hidden"
    >
      {/* MAIN WORKSHEET / CONTROL SLIP BODY */}
      <div className="flex-1 p-3.5 flex flex-col justify-between h-full min-w-0 bg-white">
        
        {/* SLIP HEADER: Slot ID, Title, Operator & External Trigger */}
        <div>
          {/* Top Operational Stamp Row */}
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#E3ECE3] text-[10px] font-mono-nums">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold px-1.5 py-0.2 rounded bg-slate-900 text-white">
                {account.slotId || '#00'}
              </span>
              {getPlatformTag()}
              <span className="text-slate-400 font-bold">|</span>
              <span className="text-slate-600 truncate max-w-[120px] font-bold">
                {account.categoryName}
              </span>
            </div>

            {/* Live Delta Tick Indicator & Sync Status */}
            <div className="flex items-center gap-1 font-bold">
              {account.syncStatus === 'SYNCED' ? (
                <span className="text-[9px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] flex items-center gap-1">
                  <span className="ping-green-manual" />
                  LIVE
                </span>
              ) : account.syncStatus === 'AUTH_ERROR' ? (
                <span className="text-[9px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-amber-300 bg-amber-50 text-amber-800">
                  AUTH REQ
                </span>
              ) : (
                <span className="text-[9px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-slate-200 bg-slate-50 text-slate-500">
                  NOT SYNCED
                </span>
              )}
              {account.liveDeltaViews ? (
                <span className="text-[#15803D] bg-[#F0FDF4] px-1 py-0.2 rounded border border-[#86EFAC] live-delta-tick">
                  &Delta; +{account.liveDeltaViews}
                </span>
              ) : null}
            </div>
          </div>

          {/* Account Title & External Trigger Button */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold tracking-tight truncate text-slate-900 group-hover:text-[#15803D] transition-colors">
                {account.accountName}
              </h3>
              <p className="text-[10px] font-mono-nums text-slate-400 truncate">
                OP: {account.inChargePerson || 'UNASSIGNED'} &bull; CH: {account.channelId ? account.channelId.slice(0, 14) + '...' : (account.instagramUsername ? `@${account.instagramUsername}` : 'DIRECT')}
              </p>
            </div>

            <button
              onClick={handleExternalClick}
              title="Open Official Channel Link"
              className="btn-tactile-neutral p-1.5 shrink-0"
            >
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* BOX 1: LIFETIME BENCHMARK ROW */}
        <div className="rounded border border-[#D7E2D7] bg-[#F8FAF8] p-2 relative font-mono-nums">
          <div className="flex items-center justify-between gap-1 mb-1">
            <div className="flex items-center gap-1">
              <span className="px-1 py-0.2 rounded text-[9px] font-extrabold uppercase bg-slate-800 text-white">
                B1
              </span>
              <span className="text-[10px] font-bold uppercase text-slate-700">
                Lifetime Metrics
              </span>
            </div>

            {/* Status Stamp: Green or Red */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setHoveredBadge('BOX1')}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase border flex items-center gap-1 ${
                  isBox1Green
                    ? 'bg-[#F0FDF4] text-[#15803D] border-[#86EFAC]'
                    : isBox1Red
                    ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FCA5A5]'
                    : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {isBox1Red && <AlertTriangle className="w-2.5 h-2.5 text-[#DC2626]" />}
                {isBox1Green && <CheckCircle2 className="w-2.5 h-2.5 text-[#15803D]" />}
                {isBox1Grey && <HelpCircle className="w-2.5 h-2.5 text-slate-400" />}
                <span>{box1.label}</span>
              </span>

              {/* Tooltip */}
              {hoveredBadge === 'BOX1' && (
                <div className="absolute right-0 bottom-full mb-1.5 z-50 w-60 rounded border border-slate-700 bg-slate-900 text-white p-2.5 text-[11px]">
                  <p className="font-bold text-[#86EFAC] mb-1">BOX 1 LIFETIME RULE:</p>
                  <p className="font-medium text-slate-200 leading-snug">{box1.reason}</p>
                </div>
              )}
            </div>
          </div>

          {/* Three Tabular Columns */}
          <div className="grid grid-cols-3 gap-1 pt-1 text-center divide-x divide-[#E3ECE3]">
            <div className="pr-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                {isYouTube ? 'Subscribers' : 'Followers'}
              </span>
              <span className="text-xs sm:text-sm font-extrabold block text-slate-900">
                {account.lifetimeSubscribers !== null && account.lifetimeSubscribers !== undefined
                  ? account.lifetimeSubscribers.toLocaleString()
                  : account.syncStatus === 'NOT_SYNCED' ? 'Not synced' : '0'}
              </span>
              <span className="text-[8px] text-slate-400 block font-normal">
                Tgt: {account.targets.minSubscribers?.toLocaleString() ?? 'Unset'}
              </span>
            </div>

            <div className="px-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Published
              </span>
              <span className="text-xs sm:text-sm font-extrabold block text-slate-900">
                {account.lifetimePosts !== null ? account.lifetimePosts : '0'}
              </span>
              <span className="text-[8px] text-slate-400 block font-normal">
                Total Files
              </span>
            </div>

            <div className="pl-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Total Views
              </span>
              <span className="text-xs sm:text-sm font-extrabold block text-slate-900">
                {account.lifetimeViews !== null ? account.lifetimeViews.toLocaleString() : '0'}
              </span>
              <span className="text-[8px] text-slate-400 block font-normal">
                Tgt: {account.targets.minLifetimeViews?.toLocaleString() ?? 'Unset'}
              </span>
            </div>
          </div>
        </div>

        {/* BOX 2: TODAY 24H ACTIVITY ROW */}
        <div className="rounded border border-[#D7E2D7] bg-[#F8FAF8] p-2 relative font-mono-nums">
          <div className="flex items-center justify-between gap-1 mb-1">
            <div className="flex items-center gap-1">
              <span className="px-1 py-0.2 rounded text-[9px] font-extrabold uppercase bg-slate-700 text-white">
                B2
              </span>
              <span className="text-[10px] font-bold uppercase text-slate-700">
                24h Performance
              </span>
            </div>

            {/* Status Stamp: Green or Red */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setHoveredBadge('BOX2')}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase border flex items-center gap-1 ${
                  isBox2Green
                    ? 'bg-[#F0FDF4] text-[#15803D] border-[#86EFAC]'
                    : isBox2Red
                    ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FCA5A5]'
                    : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {isBox2Red && <AlertTriangle className="w-2.5 h-2.5 text-[#DC2626]" />}
                {isBox2Green && <CheckCircle2 className="w-2.5 h-2.5 text-[#15803D]" />}
                {isBox2Grey && <HelpCircle className="w-2.5 h-2.5 text-slate-400" />}
                <span>{box2.label}</span>
              </span>

              {/* Tooltip */}
              {hoveredBadge === 'BOX2' && (
                <div className="absolute right-0 bottom-full mb-1.5 z-50 w-60 rounded border border-slate-700 bg-slate-900 text-white p-2.5 text-[11px]">
                  <p className="font-bold text-[#86EFAC] mb-1">BOX 2 ACTIVITY RULE:</p>
                  <p className="font-medium text-slate-200 leading-snug">{box2.reason}</p>
                </div>
              )}
            </div>
          </div>

          {/* Three Tabular Columns */}
          <div className="grid grid-cols-3 gap-1 pt-1 text-center divide-x divide-[#E3ECE3]">
            <div className="pr-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Posts 24h
              </span>
              <span className="text-xs sm:text-sm font-extrabold block text-slate-900">
                {account.todayPosts ?? 0}
              </span>
              <span className="text-[8px] text-[#15803D] block font-bold">
                Goal: {account.targets.dailyPostsTarget ?? 5}/d
              </span>
            </div>

            <div className="px-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Views 24h
              </span>
              <span className="text-xs sm:text-sm font-extrabold block text-[#15803D]">
                {account.todayViews !== null ? account.todayViews.toLocaleString() : '0'}
              </span>
              <span className="text-[8px] text-slate-400 block font-normal">
                Tgt: {account.targets.dailyViewsTarget?.toLocaleString() ?? 'Unset'}
              </span>
            </div>

            <div className="pl-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Growth 24h
              </span>
              <span className="text-xs sm:text-sm font-extrabold block text-[#15803D]">
                +{account.todayGrowth ?? 0}
              </span>
              <span className="text-[8px] text-slate-400 block font-normal">
                Goal: +{account.targets.dailyFollowerGrowthTarget ?? 'Unset'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT VERTICAL VERIFICATION STAMP PUNCH */}
      <div
        className={`w-24 sm:w-26 border-l p-2.5 flex flex-col items-center justify-between text-center shrink-0 font-mono-nums ${
          hasPostedToday
            ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#14532D]'
            : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#7F1D1D]'
        }`}
      >
        <div className="flex flex-col items-center justify-center pt-1">
          <div
            className={`w-6 h-6 rounded flex items-center justify-center mb-1 text-white font-bold text-xs ${
              hasPostedToday ? 'bg-[#15803D]' : 'bg-[#DC2626]'
            }`}
          >
            {hasPostedToday ? '✓' : '✗'}
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider block">
            {hasPostedToday ? 'VERIFIED' : 'DEFICIT'}
          </span>
          <span className="text-[8px] font-bold opacity-75 block">
            {hasPostedToday ? 'DISPATCHED' : 'PENDING'}
          </span>
        </div>

        {/* Cadence Count */}
        <div className="w-full py-1.5 border-t border-b border-black/10 text-center">
          <span className="text-[8px] uppercase font-bold text-slate-500 block font-sans">
            DAILY CADENCE
          </span>
          <span className="text-xs font-extrabold block text-slate-900 mt-0.5">
            {account.todayPosts ?? 0} / {account.targets.dailyPostsTarget ?? 5}
          </span>
        </div>

        {/* Bottom Slot Stamp */}
        <div className="text-[9px] font-bold text-slate-400">
          SLOT {account.slotId || '#00'}
        </div>
      </div>
    </div>
  );
};
