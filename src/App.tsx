import React, { useState, useEffect, useCallback } from 'react';
import {
  INITIAL_ACCOUNTS,
  INITIAL_PLATFORMS,
  INITIAL_CATEGORIES,
  INITIAL_SUBDIVISIONS,
  INITIAL_DEPARTMENTS,
  INITIAL_TASKS,
  INITIAL_INTEGRATIONS
} from './data/initialData';
import { SocialAccount, Platform, Category, Subdivision, DailyTask } from './types';
import { LiveOverviewDashboard } from './components/overview/LiveOverviewDashboard';
import { ViewerDashboard } from './components/viewer/ViewerDashboard';
import { AccountDetailView } from './components/viewer/AccountDetailView';
import { AdminPanel } from './components/admin/AdminPanel';
import { AdminPasswordModal } from './components/admin/AdminPasswordModal';
import { ConnectAccountsModal } from './components/common/ConnectAccountsModal';
import { TopNotificationToast } from './components/common/TopNotificationToast';
import { liveMetricsService } from './services/liveMetricsService';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';
import {
  RotateCw,
  LayoutGrid,
  Users,
  ShieldCheck,
  Activity,
  Sliders,
  Lock,
  Radio,
  Key,
  CheckCircle2
} from 'lucide-react';

export function App() {
  // Navigation View: 'OVERVIEW' | 'ACCOUNTS' | 'HEALTH' | 'ACTIVITY' | 'ADMIN' | 'ACCOUNT_DETAIL'
  const [currentTab, setCurrentTab] = useState<'OVERVIEW' | 'ACCOUNTS' | 'HEALTH' | 'ACTIVITY' | 'ADMIN' | 'ACCOUNT_DETAIL'>('OVERVIEW');
  const [selectedAccount, setSelectedAccount] = useState<SocialAccount | null>(null);

  // User Role
  const [userRole, setUserRole] = useState<'admin' | 'viewer'>('viewer');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState(() => liveMetricsService.getConnectionStatus());

  // Accounts state
  const [accounts, setAccounts] = useState<SocialAccount[]>(INITIAL_ACCOUNTS);
  const [platforms, setPlatforms] = useState<Platform[]>(INITIAL_PLATFORMS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>(INITIAL_SUBDIVISIONS);
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);

  // Refresh & Timestamps
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  // Real-time telemetry & API accounts refresh routine (no fake random numbers)
  const refreshTelemetry = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const synced = await liveMetricsService.syncAccountsWithLiveApi(accounts, true);
      setAccounts(synced);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch {
      // Keep real accounts on failure
    } finally {
      setIsRefreshing(false);
    }
  }, [accounts]);

  // Initial mount live sync check & 30-second polling interval
  useEffect(() => {
    liveMetricsService.syncAccountsWithLiveApi(accounts, false).then((synced) => {
      setAccounts(synced);
    });

    const pollTimer = setInterval(() => {
      refreshTelemetry();
    }, 30000);

    return () => clearInterval(pollTimer);
  }, [refreshTelemetry]);

  // Supabase Realtime Subscription (if connected)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel('public:social_accounts_live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'social_accounts' },
        () => {
          refreshTelemetry();
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [refreshTelemetry]);

  const handleSelectAccount = (account: SocialAccount) => {
    setSelectedAccount(account);
    setCurrentTab('ACCOUNT_DETAIL');
  };

  const handleSaveAccount = (account: SocialAccount) => {
    setAccounts((prev) => {
      const exists = prev.some((a) => a.id === account.id);
      if (exists) {
        return prev.map((a) => (a.id === account.id ? account : a));
      }
      return [account, ...prev];
    });
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAddPlatform = (plat: Platform) => {
    setPlatforms((prev) => [...prev, plat]);
  };

  const handleAddCategory = (cat: Category) => {
    setCategories((prev) => [...prev, cat]);
  };

  const handleAddSubdivision = (sub: Subdivision) => {
    setSubdivisions((prev) => [...prev, sub]);
  };

  const handleAddTask = (task: DailyTask) => {
    setTasks((prev) => [task, ...prev]);
  };

  const handleImportAccounts = (imported: SocialAccount[]) => {
    setAccounts((prev) => [...imported, ...prev]);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAF9] text-[#0F172A]">
      {/* 1. LEFT SIDEBAR NAVIGATION (Matching Reference Video) */}
      <aside className="w-60 sm:w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 sticky top-0 h-screen z-30">
        <div>
          {/* Brand Header */}
          <div
            onClick={() => setCurrentTab('OVERVIEW')}
            className="flex items-center gap-3 p-5 cursor-pointer group border-b border-slate-100"
          >
            <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-xs group-hover:bg-emerald-100 transition-colors">
              <RotateCw className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 block">
                Social Synce
              </span>
              <span className="text-xs font-medium text-slate-400 block">
                Live Social Analytics
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3.5 space-y-6">
            {/* ANALYTICS SECTION */}
            <div>
              <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                ANALYTICS
              </div>
              <div className="space-y-1">
                {/* 1. OVERVIEW */}
                <button
                  onClick={() => setCurrentTab('OVERVIEW')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    currentTab === 'OVERVIEW'
                      ? 'bg-emerald-50 text-emerald-700 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <LayoutGrid className="w-4 h-4" />
                    <span>Overview</span>
                  </div>
                </button>

                {/* 2. ACCOUNTS */}
                <button
                  onClick={() => setCurrentTab('ACCOUNTS')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    currentTab === 'ACCOUNTS'
                      ? 'bg-emerald-50 text-emerald-700 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4" />
                    <span>Accounts</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    {accounts.length}
                  </span>
                </button>

                {/* 3. HEALTH & TASKS */}
                <button
                  onClick={() => setCurrentTab('HEALTH')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    currentTab === 'HEALTH'
                      ? 'bg-emerald-50 text-emerald-700 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Health & Tasks</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    2
                  </span>
                </button>

                {/* 4. LIVE ACTIVITY */}
                <button
                  onClick={() => setCurrentTab('ACTIVITY')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    currentTab === 'ACTIVITY'
                      ? 'bg-emerald-50 text-emerald-700 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Activity className="w-4 h-4" />
                    <span>Live Activity</span>
                  </div>
                </button>
              </div>
            </div>

            {/* MANAGEMENT SECTION */}
            <div>
              <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                MANAGEMENT
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => {
                    if (isAdminAuthenticated) {
                      setUserRole('admin');
                      setCurrentTab('ADMIN');
                    } else {
                      setIsPasswordModalOpen(true);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    currentTab === 'ADMIN'
                      ? 'bg-emerald-50 text-emerald-700 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Sliders className="w-4 h-4" />
                    <span>Admin Panel</span>
                  </div>
                  {!isAdminAuthenticated && (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom Sidebar Box: Live API Connection Card + Mode Switcher */}
        <div className="p-3.5 border-t border-slate-100">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 mb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                {apiStatus.isYouTubeConnected || apiStatus.isInstagramConnected ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Live APIs Connected</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                    <span>Live Metrics Mode</span>
                  </>
                )}
              </div>
            </div>
            <p className="text-[11px] text-emerald-700/80 font-medium mt-1 leading-snug">
              {apiStatus.isYouTubeConnected || apiStatus.isInstagramConnected
                ? 'YouTube & Instagram live metrics streaming directly into dashboard.'
                : 'Connect your YouTube API Key or Meta Graph Token for live real-time metrics.'}
            </p>
            <button
              onClick={() => setIsConnectModalOpen(true)}
              className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-100/60 transition-colors shadow-2xs"
            >
              <Key className="w-3 h-3 text-emerald-600" />
              <span>{apiStatus.isYouTubeConnected || apiStatus.isInstagramConnected ? 'Manage API Connections' : 'Connect Social APIs'}</span>
            </button>
          </div>

          {/* Viewer vs Admin Pill Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => {
                setUserRole('viewer');
                setIsAdminAuthenticated(false);
                if (currentTab === 'ADMIN') setCurrentTab('OVERVIEW');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                userRole === 'viewer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Viewer
            </button>
            <button
              onClick={() => {
                if (isAdminAuthenticated) {
                  setUserRole('admin');
                  setCurrentTab('ADMIN');
                } else {
                  setIsPasswordModalOpen(true);
                }
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                userRole === 'admin'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {/* OVERVIEW TAB (Exact match to reference video) */}
        {currentTab === 'OVERVIEW' && (
          <LiveOverviewDashboard
            accounts={accounts}
            onSelectAccount={handleSelectAccount}
            onRefresh={refreshTelemetry}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
            onOpenConnectModal={() => setIsConnectModalOpen(true)}
          />
        )}

        {/* ACCOUNTS TAB (Fleet Accounts Grid with search, filters, details) */}
        {currentTab === 'ACCOUNTS' && (
          <ViewerDashboard
            accounts={accounts}
            platforms={platforms}
            categories={categories}
            subdivisions={subdivisions}
            departments={INITIAL_DEPARTMENTS}
            tasks={tasks}
            onSelectAccount={handleSelectAccount}
            onRefresh={refreshTelemetry}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}

        {/* HEALTH & TASKS TAB */}
        {currentTab === 'HEALTH' && (
          <ViewerDashboard
            accounts={accounts}
            platforms={platforms}
            categories={categories}
            subdivisions={subdivisions}
            departments={INITIAL_DEPARTMENTS}
            tasks={tasks}
            onSelectAccount={handleSelectAccount}
            onRefresh={refreshTelemetry}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}

        {/* LIVE ACTIVITY TAB */}
        {currentTab === 'ACTIVITY' && (
          <LiveOverviewDashboard
            accounts={accounts}
            onSelectAccount={handleSelectAccount}
            onRefresh={refreshTelemetry}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}

        {/* ACCOUNT DETAIL VIEW */}
        {currentTab === 'ACCOUNT_DETAIL' && selectedAccount && (
          <AccountDetailView
            account={selectedAccount}
            onBack={() => {
              setCurrentTab('ACCOUNTS');
            }}
            onEditInAdmin={() => {
              setIsPasswordModalOpen(true);
            }}
          />
        )}

        {/* ADMIN PANEL */}
        {currentTab === 'ADMIN' && (
          <AdminPanel
            accounts={accounts}
            platforms={platforms}
            categories={categories}
            subdivisions={subdivisions}
            departments={INITIAL_DEPARTMENTS}
            tasks={tasks}
            integrations={INITIAL_INTEGRATIONS}
            onSaveAccount={handleSaveAccount}
            onDeleteAccount={handleDeleteAccount}
            onAddPlatform={handleAddPlatform}
            onAddCategory={handleAddCategory}
            onAddSubdivision={handleAddSubdivision}
            onAddTask={handleAddTask}
            onImportAccounts={handleImportAccounts}
            userRole={userRole}
          />
        )}
      </main>

      {/* Live Top Notification Toast for Deltas & Warnings */}
      <TopNotificationToast />

      {/* Admin Password Gate Modal */}
      <AdminPasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={() => {
          setIsAdminAuthenticated(true);
          setUserRole('admin');
          setIsPasswordModalOpen(false);
          setCurrentTab('ADMIN');
        }}
      />

      {/* Social Accounts & APIs Connection Modal */}
      <ConnectAccountsModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onCredentialsUpdated={() => {
          setApiStatus(liveMetricsService.getConnectionStatus());
          refreshTelemetry();
        }}
      />
    </div>
  );
}

export default App;
