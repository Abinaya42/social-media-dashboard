import React from 'react';
import { SocialAccount } from '../../types';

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
    <div className="space-y-2.5">
      {/* Station Section Label */}
      <div className="flex items-center justify-between px-1 text-[11px] font-mono-nums">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800 uppercase tracking-wider">
            PRIMARY FLEET WORKBENCHES // TELEMETRY MONITORS
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-500">{accounts.length} REGISTERED FLEETS</span>
        </div>
        <span className="text-[#15803D] font-bold">● PROTOCOL VERIFIED</span>
      </div>

      {/* Fleets Grid: YouTube & Instagram Workbenches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {/* YOUTUBE WORKBENCH */}
        <div className="bg-white border border-[#D7E2D7] rounded p-3.5 flex flex-col justify-between shadow-xs">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-[#E3ECE3]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded border border-rose-300 bg-rose-50 text-rose-700 font-mono-nums font-bold text-[10px]">
                YT:MONITOR
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                  YouTube Fleet Registry
                </h3>
                <p className="text-[10px] font-mono-nums text-slate-400">
                  {ytAccounts.length} Verified Broadcast Channels
                </p>
              </div>
            </div>

            <span className="text-[10px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]">
              ● LIVE
            </span>
          </div>

          {/* Tabular Stats Grid */}
          <div className="grid grid-cols-2 gap-3 py-3 font-mono-nums text-center divide-x divide-[#E3ECE3]">
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Total Subscribers
              </span>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                {ytSubs.toLocaleString()}
              </div>
              <span className="text-[9px] text-slate-500 block font-normal">
                Cumulative Audience
              </span>
            </div>

            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Published Content
              </span>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                {ytPosts.toLocaleString()}
              </div>
              <span className="text-[9px] text-slate-500 block font-normal">
                Videos in Library
              </span>
            </div>
          </div>

          {/* Daily Status Banner - Tactile Green or Red */}
          <div
            className={`rounded px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-nums font-bold border ${
              ytTodayPosts > 0
                ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#7F1D1D]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span>{ytTodayPosts > 0 ? '✓ [DISPATCH PASSED]:' : '✗ [DISPATCH PENDING]:'}</span>
              <span>{ytTodayPosts > 0 ? `${ytTodayPosts} Published Today` : 'Zero Releases Today'}</span>
            </div>
            <div className="text-[11px] font-normal">
              {ytTodayViews.toLocaleString()} views today
            </div>
          </div>
        </div>

        {/* INSTAGRAM WORKBENCH */}
        <div className="bg-white border border-[#D7E2D7] rounded p-3.5 flex flex-col justify-between shadow-xs">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-[#E3ECE3]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] font-mono-nums font-bold text-[10px]">
                IG:MONITOR
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                  Instagram Fleet Registry
                </h3>
                <p className="text-[10px] font-mono-nums text-slate-400">
                  {igAccounts.length} Verified Meta Graph Profiles
                </p>
              </div>
            </div>

            <span className="text-[10px] font-mono-nums font-bold px-1.5 py-0.2 rounded border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]">
              ● LIVE
            </span>
          </div>

          {/* Tabular Stats Grid */}
          <div className="grid grid-cols-2 gap-3 py-3 font-mono-nums text-center divide-x divide-[#E3ECE3]">
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Total Followers
              </span>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                {igFollowers.toLocaleString()}
              </div>
              <span className="text-[9px] text-slate-500 block font-normal">
                Follower Community
              </span>
            </div>

            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400 block font-sans">
                Published Content
              </span>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                {igPosts.toLocaleString()}
              </div>
              <span className="text-[9px] text-slate-500 block font-normal">
                Total Reels / Posts
              </span>
            </div>
          </div>

          {/* Daily Status Banner */}
          <div
            className={`rounded px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-nums font-bold border ${
              igTodayPosts > 0
                ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#7F1D1D]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span>{igTodayPosts > 0 ? '✓ [DISPATCH PASSED]:' : '✗ [DISPATCH PENDING]:'}</span>
              <span>{igTodayPosts > 0 ? `${igTodayPosts} Published Today` : 'Zero Releases Today'}</span>
            </div>
            <div className="text-[11px] font-normal">
              {igTodayViews.toLocaleString()} views today
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
