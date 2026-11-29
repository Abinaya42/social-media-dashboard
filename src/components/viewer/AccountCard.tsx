import React from 'react';
import { SocialAccount } from '../../types';
import { calculateAccountHealth } from '../../services/healthService';
import { calculateTrend } from '../../services/trendService';
import { TrendBadge } from '../common/TrendBadge';
import { 
  ExternalLink, 
  Eye, 
  Users, 
  CheckCircle2, 
  XCircle,
  HelpCircle,
  UserCheck
} from 'lucide-react';

interface Props {
  account: SocialAccount;
  onSelectAccount: (account: SocialAccount) => void;
}

export const AccountCard: React.FC<Props> = ({ account, onSelectAccount }) => {
  const { box1, box2 } = calculateAccountHealth(account);

  const yesterdayViews = account.history.length >= 2 ? account.history[account.history.length - 2].viewsToday : null;
  const viewsTrend = calculateTrend(account.todayViews, yesterdayViews, 'vs yesterday');

  const handleExternalClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (account.platformName.toLowerCase().includes('youtube')) {
      let targetUrl = account.publicUrl;
      if (!targetUrl || targetUrl.trim() === '' || targetUrl.includes('YouTube') && !targetUrl.startsWith('http')) {
        if (account.channelId) {
          targetUrl = `https://www.youtube.com/channel/${account.channelId}`;
        }
      }
      if (targetUrl && targetUrl.startsWith('http')) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        alert(`Cannot open YouTube channel: URL is invalid or missing. Flagged channel ID: ${account.channelId || 'None'}`);
      }
    } else if (account.platformName.toLowerCase().includes('instagram')) {
      const targetUrl = account.publicUrl;
      if (targetUrl && targetUrl.startsWith('https://www.instagram.com/') && !targetUrl.includes('/reel/')) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        alert('Instagram profile link is unavailable or needs verification. Please update in Admin Panel.');
      }
    } else {
      if (account.publicUrl && account.publicUrl.startsWith('http')) {
        window.open(account.publicUrl, '_blank', 'noopener,noreferrer');
      } else {
        alert('External link is not configured for this account.');
      }
    }
  };

  const getStatusIcon = (status: 'GREEN' | 'RED' | 'GREY') => {
    if (status === 'GREEN') return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />;
    if (status === 'RED') return <XCircle className="w-3.5 h-3.5 text-rose-500" />;
    return <HelpCircle className="w-3.5 h-3.5 text-zinc-400" />;
  };

  return (
    <div
      onClick={() => onSelectAccount(account)}
      className="group relative cursor-pointer overflow-hidden rounded-2xl border p-5 transition-all duration-200 shadow-sm hover:shadow-md"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)'
      }}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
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
            <span className="text-xs font-medium truncate" style={{ color: 'var(--text-muted)' }}>
              {account.categoryName} {account.subdivisionName ? `• ${account.subdivisionName}` : ''}
            </span>
          </div>

          <h3
            className="mt-2 text-base sm:text-lg font-bold tracking-tight truncate group-hover:text-[var(--accent-primary)] transition-colors"
            style={{ color: 'var(--text-primary)' }}
          >
            {account.accountName}
          </h3>

          {account.departmentName && (
            <p className="text-xs font-medium mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
              {account.departmentName}
            </p>
          )}
        </div>

        <button
          onClick={handleExternalClick}
          title="Open official channel"
          className="flex h-8 w-8 items-center justify-center rounded-lg border transition-all"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)'
          }}
        >
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>

      {/* Metrics Row */}
      <div className="mt-4 grid grid-cols-2 gap-3 py-3 border-y" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            <Users className="w-3.5 h-3.5" />
            <span>Audience</span>
          </span>
          <span className="mt-1 block text-lg font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {account.lifetimeSubscribers !== null ? account.lifetimeSubscribers.toLocaleString() : 'Not connected'}
          </span>
        </div>

        <div>
          <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            <Eye className="w-3.5 h-3.5" />
            <span>Today Views</span>
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
              {account.todayViews !== null ? account.todayViews.toLocaleString() : '0'}
            </span>
            {viewsTrend && <TrendBadge trend={viewsTrend} showPeriod={false} />}
          </div>
        </div>
      </div>

      {/* Health status footer */}
      <div className="mt-4 flex items-center justify-between text-xs font-semibold">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            {getStatusIcon(box1.status)}
            <span style={{ color: 'var(--text-secondary)' }}>B1: {box1.label}</span>
          </span>
          <span>&bull;</span>
          <span className="flex items-center gap-1">
            {getStatusIcon(box2.status)}
            <span style={{ color: 'var(--text-secondary)' }}>B2: {box2.label}</span>
          </span>
        </div>

        {account.inChargePerson && (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)'
            }}
          >
            <UserCheck className="w-3 h-3" />
            <span>{account.inChargePerson}</span>
          </span>
        )}
      </div>
    </div>
  );
};
