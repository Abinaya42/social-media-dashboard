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
  UserCheck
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
      return <PlaySquare className="w-5 h-5 text-red-500" />;
    }
    if (account.platformName.toLowerCase().includes('instagram')) {
      return <Camera className="w-5 h-5 text-pink-500" />;
    }
    return <Share2 className="w-5 h-5 text-emerald-500" />;
  };

  return (
    <div
      onClick={() => onSelectAccount(account)}
      className="group relative cursor-pointer rounded-2xl border transition-all duration-250 flex flex-row h-[320px] w-full overflow-visible shadow-sm hover:shadow-lg"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)'
      }}
    >
      {/* LEFT / MAIN SECTION OF THE ACCOUNT PROPERTY CARD */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between h-full min-w-0">
        {/* Account Header */}
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-xs"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                {getPlatformIcon()}
              </div>
              <div className="min-w-0">
                <span
                  className="text-xs font-bold uppercase tracking-wider block truncate"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {account.platformName} &bull; {account.categoryName}
                </span>
                <h3
                  className="text-base sm:text-lg font-bold tracking-tight truncate group-hover:text-[var(--accent-primary)] transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {account.accountName}
                </h3>
              </div>
            </div>

            {/* In-Charge Person & External Link */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right">
                <span className="block text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  In-Charge
                </span>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold border"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: 'var(--accent-primary)'
                  }}
                >
                  <UserCheck className="w-3 h-3" />
                  <span className="truncate max-w-[80px]">{account.inChargePerson || 'Unassigned'}</span>
                </span>
              </div>

              <button
                onClick={handleExternalClick}
                title="Open official channel in new tab"
                className="flex h-8 w-8 items-center justify-center rounded-lg border transition-all"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)'
                }}
              >
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* BOX 1: PLATFORM-SPECIFIC LIFETIME METRICS */}
        <div
          className="rounded-xl border p-2.5 sm:p-3 relative transition-all"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between gap-1.5 mb-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider shrink-0"
                style={{
                  backgroundColor: 'var(--btn-primary-bg)',
                  color: 'var(--btn-primary-text)'
                }}
              >
                Box 1
              </span>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider truncate" style={{ color: 'var(--text-secondary)' }}>
                {isYouTube ? 'Lifetime' : 'Lifetime'}
              </span>
            </div>

            {/* STATUS BADGE */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setHoveredBadge('BOX1')}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wide border flex items-center gap-1 cursor-help transition-all whitespace-nowrap ${
                  isBox1Green
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : isBox1Red
                    ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
                    : 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20'
                }`}
              >
                {isBox1Red && <AlertTriangle className="w-3 h-3 text-rose-500" />}
                {isBox1Green && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                {isBox1Grey && <HelpCircle className="w-3 h-3 text-zinc-400" />}
                <span>{box1.label}</span>
              </span>

              {/* TOOLTIP */}
              {hoveredBadge === 'BOX1' && (
                <div
                  className={`absolute right-0 bottom-full mb-3 z-[150] w-72 rounded-xl p-3.5 shadow-xl text-xs text-left animate-in fade-in duration-150 border ${
                    isBox1Red
                      ? 'bg-rose-950 text-rose-100 border-rose-500'
                      : 'bg-[#162025] text-zinc-100 border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold uppercase text-xs mb-1.5 pb-1 border-b border-white/10">
                    {isBox1Red ? <AlertTriangle className="w-4 h-4 text-rose-400" /> : <HelpCircle className="w-4 h-4 text-zinc-400" />}
                    <span>{isBox1Red ? 'Why Box 1 is RED:' : 'Box 1 Health Status:'}</span>
                  </div>
                  <p className="font-medium text-xs leading-relaxed opacity-95">
                    {box1.reason}
                  </p>
                  {box1.target && (
                    <div className="mt-2 pt-2 border-t border-white/10 text-xs flex justify-between font-semibold">
                      <span>Current: <strong>{box1.actual?.toLocaleString() ?? 'N/A'}</strong></span>
                      <span>Target: <strong className="text-emerald-400">{box1.target?.toLocaleString() ?? 'N/A'}</strong></span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Current Lifetime Data */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="border-r pr-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="text-[10px] uppercase font-bold block truncate" style={{ color: 'var(--text-muted)' }}>
                {isYouTube ? 'Subscribers' : 'Followers'}
              </span>
              <span className="text-base sm:text-lg font-extrabold block leading-tight mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {account.lifetimeSubscribers !== null ? account.lifetimeSubscribers.toLocaleString() : 'No data'}
              </span>
              <span className="text-[10px] block truncate font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {account.targets.minSubscribers ? `Tgt: ${account.targets.minSubscribers.toLocaleString()}` : 'Tgt: Unset'}
              </span>
            </div>

            <div className="border-r px-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="text-[10px] uppercase font-bold block truncate" style={{ color: 'var(--text-muted)' }}>
                {isYouTube ? 'Content' : 'Posts/Reels'}
              </span>
              <span className="text-base sm:text-lg font-extrabold block leading-tight mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {account.lifetimePosts !== null ? account.lifetimePosts : '0'}
              </span>
              <span className="text-[10px] block truncate font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Total Active
              </span>
            </div>

            <div className="pl-2">
              <span className="text-[10px] uppercase font-bold block truncate" style={{ color: 'var(--text-muted)' }}>
                Total Views
              </span>
              <span className="text-base sm:text-lg font-extrabold block leading-tight mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {account.lifetimeViews !== null ? account.lifetimeViews.toLocaleString() : '0'}
              </span>
              <span className="text-[10px] block truncate font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {account.targets.minLifetimeViews ? `Tgt: ${account.targets.minLifetimeViews.toLocaleString()}` : 'Tgt: Unset'}
              </span>
            </div>
          </div>
        </div>

        {/* BOX 2: DAY UPDATES ONLY */}
        <div
          className="rounded-xl border p-2.5 sm:p-3 relative transition-all"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between gap-1.5 mb-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider shrink-0"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  color: 'var(--text-secondary)'
                }}
              >
                Box 2
              </span>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider truncate" style={{ color: 'var(--text-secondary)' }}>
                Today's Activity
              </span>
            </div>

            {/* STATUS BADGE */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setHoveredBadge('BOX2')}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wide border flex items-center gap-1 cursor-help transition-all whitespace-nowrap ${
                  isBox2Green
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : isBox2Red
                    ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
                    : 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20'
                }`}
              >
                {isBox2Red && <AlertTriangle className="w-3 h-3 text-rose-500" />}
                {isBox2Green && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                {isBox2Grey && <HelpCircle className="w-3 h-3 text-zinc-400" />}
                <span>{box2.label}</span>
              </span>

              {/* TOOLTIP */}
              {hoveredBadge === 'BOX2' && (
                <div
                  className={`absolute right-0 bottom-full mb-3 z-[150] w-72 rounded-xl p-3.5 shadow-xl text-xs text-left animate-in fade-in duration-150 border ${
                    isBox2Red
                      ? 'bg-rose-950 text-rose-100 border-rose-500'
                      : 'bg-[#162025] text-zinc-100 border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold uppercase text-xs mb-1.5 pb-1 border-b border-white/10">
                    {isBox2Red ? <AlertTriangle className="w-4 h-4 text-rose-400" /> : <HelpCircle className="w-4 h-4 text-zinc-400" />}
                    <span>{isBox2Red ? 'Why Box 2 is RED:' : 'Box 2 Activity Status:'}</span>
                  </div>
                  <p className="font-medium text-xs leading-relaxed opacity-95">
                    {box2.reason}
                  </p>
                  {isBox1Red && (
                    <div className="mt-2 text-xs font-bold text-rose-200 bg-rose-900/60 p-2 rounded-lg border border-rose-500/40">
                      * Mandatory Rule: Box 2 locked to RED because Box 1 (Lifetime Health) failed targets.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Today's Metrics */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="border-r pr-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="text-[10px] uppercase font-bold block truncate" style={{ color: 'var(--text-muted)' }}>
                {isYouTube ? 'Today Content' : 'Today Posts'}
              </span>
              <span className="text-base sm:text-lg font-extrabold block leading-tight mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {account.todayPosts !== null ? `${account.todayPosts}` : '0'}
              </span>
              <span className="text-[10px] block truncate font-semibold mt-0.5" style={{ color: 'var(--accent-primary)' }}>
                Goal: {account.targets.dailyPostsTarget ?? 5} / d
              </span>
            </div>

            <div className="border-r px-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="text-[10px] uppercase font-bold block truncate" style={{ color: 'var(--text-muted)' }}>
                Today Views
              </span>
              <span className="text-base sm:text-lg font-extrabold block leading-tight mt-0.5 text-emerald-600 dark:text-emerald-400">
                {account.todayViews !== null ? account.todayViews.toLocaleString() : '0'}
              </span>
              <span className="text-[10px] block truncate font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {account.targets.dailyViewsTarget ? `Tgt: ${account.targets.dailyViewsTarget.toLocaleString()}` : 'Tgt: Unset'}
              </span>
            </div>

            <div className="pl-2">
              <span className="text-[10px] uppercase font-bold block truncate" style={{ color: 'var(--text-muted)' }}>
                {isYouTube ? 'Today Subs' : 'Today Followers'}
              </span>
              <span className="text-base sm:text-lg font-extrabold block leading-tight mt-0.5 text-emerald-600 dark:text-emerald-400">
                +{account.todayGrowth ?? 0}
              </span>
              <span className="text-[10px] block truncate font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {account.targets.dailyFollowerGrowthTarget ? `Goal: +${account.targets.dailyFollowerGrowthTarget}` : 'Goal: Unset'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE VERTICAL AUDIT WIDGET */}
      <div
        className={`w-24 sm:w-28 border-l p-4 flex flex-col items-center justify-center gap-2 text-center rounded-r-2xl transition-all relative shrink-0 ${
          hasPostedToday
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
            : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
        }`}
        onMouseEnter={() => !hasPostedToday && setHoveredBadge('POST_AUDIT')}
        onMouseLeave={() => setHoveredBadge(null)}
      >
        <div className="flex flex-col items-center justify-center">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center mb-1.5 ${
              hasPostedToday
                ? 'bg-emerald-500 text-white'
                : 'bg-rose-500 text-white animate-pulse'
            }`}
          >
            {hasPostedToday ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
          </div>
          <span className="text-xs font-extrabold uppercase tracking-wider block">
            {hasPostedToday ? 'POSTED' : 'PENDING'}
          </span>
          <span className="text-[10px] font-semibold opacity-80 block mt-0.5">
            {hasPostedToday ? 'Verified' : 'No Post Today'}
          </span>
        </div>

        <div className="w-full border-t my-1 opacity-30" style={{ borderColor: 'currentColor' }} />

        <div className="text-center">
          <span className="text-[10px] uppercase font-bold opacity-75 block">Daily Goal</span>
          <span className="text-sm font-extrabold block mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {account.todayPosts ?? 0} / {account.targets.dailyPostsTarget ?? 5}
          </span>
        </div>

        {/* TOOLTIP FOR DAILY AUDIT */}
        {hoveredBadge === 'POST_AUDIT' && !hasPostedToday && (
          <div className="absolute right-full top-1/2 -translate-y-1/2 mr-3 z-[150] w-72 rounded-xl bg-rose-950 border border-rose-500 p-3.5 shadow-xl text-xs text-left animate-in fade-in duration-150 text-white">
            <div className="flex items-center gap-1.5 text-rose-300 font-bold uppercase text-xs mb-1.5 pb-1 border-b border-rose-800">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>Daily Publishing Notice</span>
            </div>
            <p className="font-medium text-xs leading-relaxed text-zinc-100">
              Zero posts or videos published today across this property.
            </p>
            <div className="mt-2 pt-2 border-t border-rose-800/60 text-xs text-zinc-300 flex justify-between font-semibold">
              <span>Status: <strong className="text-rose-300">PENDING</strong></span>
              <span>Target: <strong className="text-emerald-400">{account.targets.dailyPostsTarget ?? 'Not configured'}</strong></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
