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
import { AuthModal } from './components/common/AuthModal';
import { liveMetricsService } from './services/liveMetricsService';
import { authService, UserSession } from './services/authService';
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
  CheckCircle2,
  LogIn,
  UserCheck,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';

type TabType = 'OVERVIEW' | 'ACCOUNTS' | 'HEALTH' | 'ACTIVITY' | 'ADMIN' | 'ACCOUNT_DETAIL';

export function App() {
  // Accounts state
  const [accounts, setAccounts] = useState<SocialAccount[]>(INITIAL_ACCOUNTS);
  const [platforms, setPlatforms] = useState<Platform[]>(INITIAL_PLATFORMS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>(INITIAL_SUBDIVISIONS);
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);

  // Navigation View & Selected Account
  const [currentTab, setCurrentTab] = useState<TabType>('OVERVIEW');
  const [selectedAccount, setSelectedAccount] = useState<SocialAccount | null>(null);

  // User Authentication & Session
  const [userSession, setUserSession] = useState<UserSession>(() => authService.getCurrentSession());
  const [userRole, setUserRole] = useState<'admin' | 'viewer'>(() => {
    const s = authService.getCurrentSession();
    return s.role || 'viewer';
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    const s = authService.getCurrentSession();
    return s.role === 'admin' && s.isAuthenticated;
  });

  // Modals
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'admin' | 'guest'>('signin');

  // API Status & Refreshing
  const [apiStatus, setApiStatus] = useState(() => liveMetricsService.getConnectionStatus());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  // Helper: Find account by identifier (ID, channelId, instagramUsername, or Name)
  const findAccountByIdentifier = useCallback((identifier: string): SocialAccount | undefined => {
    const clean = decodeURIComponent(identifier).trim().toLowerCase();
    return accounts.find((a) =>
      a.id.toLowerCase() === clean ||
      (a.channelId && a.channelId.toLowerCase() === clean) ||
      (a.instagramUsername && a.instagramUsername.toLowerCase() === clean) ||
      a.accountName.toLowerCase() === clean
    );
  }, [accounts]);

  // Client-Side Routing: Parse URL path / hash into Tab & Account State
  const syncStateFromUrl = useCallback(() => {
    try {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
      const hash = window.location.hash.toLowerCase().replace(/^#\/?/, '').replace(/\/+$/, '');
      const pathTarget = hash || pathname;

      if (pathTarget.includes('login') || pathTarget.includes('signin') || pathTarget.includes('auth')) {
        setIsAuthModalOpen(true);
        setCurrentTab('OVERVIEW');
        return;
      }

      if (pathTarget.includes('account/')) {
        const parts = pathTarget.split('account/');
        const accountParam = parts[1];
        if (accountParam) {
          const match = findAccountByIdentifier(accountParam);
          if (match) {
            setSelectedAccount(match);
            setCurrentTab('ACCOUNT_DETAIL');
            return;
          }
        }
      }

      if (pathTarget.includes('accounts')) {
        setCurrentTab('ACCOUNTS');
      } else if (pathTarget.includes('health') || pathTarget.includes('tasks')) {
        setCurrentTab('HEALTH');
      } else if (pathTarget.includes('activity')) {
        setCurrentTab('ACTIVITY');
      } else if (pathTarget.includes('admin')) {
        setCurrentTab('ADMIN');
      } else {
        setCurrentTab('OVERVIEW');
      }
    } catch {
      setCurrentTab('OVERVIEW');
    }
  }, [findAccountByIdentifier]);

  // Navigate Tab with URL History Update
  const navigateTab = (tab: TabType, account?: SocialAccount) => {
    setCurrentTab(tab);
    if (tab === 'ACCOUNT_DETAIL' && account) {
      setSelectedAccount(account);
      if (window.history.pushState) {
        window.history.pushState({ tab, accountId: account.id }, '', `/account/${account.id}`);
      }
    } else {
      if (tab !== 'ACCOUNT_DETAIL') {
        setSelectedAccount(null);
      }
      if (window.history.pushState) {
        const path = tab === 'OVERVIEW' ? '/' : `/${tab.toLowerCase()}`;
        window.history.pushState({ tab }, '', path);
      }
    }
  };

  // Listen to Browser Back / Forward and Hash Changes
  useEffect(() => {
    syncStateFromUrl();
    const handlePopState = () => syncStateFromUrl();
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, [syncStateFromUrl]);

  // Initialize Auth & Check OAuth Callback
  useEffect(() => {
    authService.initAuth().then(({ session, message }) => {
      if (session) {
        setUserSession(session);
        setUserRole(session.role);
        setIsAdminAuthenticated(session.role === 'admin' && session.isAuthenticated);
      }
      if (message) {
        liveMetricsService.emitDelta({
          id: `auth-${Date.now()}`,
          platform: 'YouTube',
          type: 'subscriber',
          title: 'Account Access Granted',
          delta: 1,
          total: 1,
          accountName: session?.name || 'User',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        });
      }
    });

    if (isSupabaseConfigured && supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sbSession) => {
        if (sbSession?.user) {
          const u = sbSession.user;
          const newSession: UserSession = {
            isAuthenticated: true,
            userType: 'supabase_user',
            email: u.email,
            name: u.user_metadata?.full_name || u.email?.split('@')[0],
            role: u.user_metadata?.role === 'admin' ? 'admin' : 'viewer',
            lastLoginAt: new Date().toISOString()
          };
          authService.saveSession(newSession);
          setUserSession(newSession);
          setUserRole(newSession.role);
          setIsAdminAuthenticated(newSession.role === 'admin');
        } else if (_event === 'SIGNED_OUT') {
          const guest = authService.enterAsGuest();
          setUserSession(guest);
          setUserRole('viewer');
          setIsAdminAuthenticated(false);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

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
    navigateTab('ACCOUNT_DETAIL', account);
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

  const handleAuthSuccess = (session: UserSession) => {
    setUserSession(session);
    setUserRole(session.role);
    setIsAdminAuthenticated(session.role === 'admin');
    if (session.role === 'admin' && currentTab === 'ADMIN') {
      navigateTab('ADMIN');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAF9] text-[#0F172A]">
      {/* 1. LEFT SIDEBAR NAVIGATION (Social Synce Brand & Navigation) */}
      <aside className="w-60 sm:w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 sticky top-0 h-screen z-30">
        <div>
          {/* Brand Header */}
          <div
            onClick={() => navigateTab('OVERVIEW')}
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

          {/* User Account / Session Pill */}
          <div className="px-3.5 pt-3.5">
            <div className="flex items-center justify-between p-2.5 rounded-xl border border-emerald-100 bg-emerald-50/50">
              <div className="flex items-center gap-2 min-w-0">
                <div className="h-7 w-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                  {userSession.role === 'admin' ? 'A' : 'V'}
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-extrabold text-slate-900 block truncate">
                    {userSession.name || (userSession.role === 'admin' ? 'Station Admin' : 'Guest Viewer')}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold block capitalize truncate">
                    {userSession.role} &bull; {userSession.userType === 'admin' ? 'Passcode Auth' : (userSession.isAuthenticated ? 'Logged In' : 'Guest')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setAuthModalMode('signin');
                  setIsAuthModalOpen(true);
                }}
                title="Enter Account / Switch User"
                className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors shrink-0"
              >
                <LogIn className="w-4 h-4" />
              </button>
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
                  onClick={() => navigateTab('OVERVIEW')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
                  onClick={() => navigateTab('ACCOUNTS')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
                  onClick={() => navigateTab('HEALTH')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
                    {tasks.length}
                  </span>
                </button>

                {/* 4. LIVE ACTIVITY */}
                <button
                  onClick={() => navigateTab('ACTIVITY')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
                      navigateTab('ADMIN');
                    } else {
                      setAuthModalMode('admin');
                      setIsAuthModalOpen(true);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
              className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-100/60 transition-colors shadow-2xs cursor-pointer"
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
                if (currentTab === 'ADMIN') navigateTab('OVERVIEW');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
                  navigateTab('ADMIN');
                } else {
                  setAuthModalMode('admin');
                  setIsAuthModalOpen(true);
                }
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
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
        {/* Top Header Row with Enter Account & Sync Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-200/80">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-slate-800">
              {currentTab === 'OVERVIEW' && 'Real-Time Operational Overview'}
              {currentTab === 'ACCOUNTS' && 'Fleet Account Ledger'}
              {currentTab === 'HEALTH' && 'Account Cadence & Health Tracking'}
              {currentTab === 'ACTIVITY' && 'Live Telemetry & Activity Feed'}
              {currentTab === 'ADMIN' && 'Station Administration & Registry'}
              {currentTab === 'ACCOUNT_DETAIL' && `Account Detail: ${selectedAccount?.accountName || 'Profile'}`}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-xs text-slate-400 font-mono">
              Last synced: {lastUpdated}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Sync Now Button */}
            <button
              onClick={refreshTelemetry}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Now'}</span>
            </button>

            {/* Enter Account / Profile Button */}
            <button
              onClick={() => {
                setAuthModalMode('signin');
                setIsAuthModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{userSession.isAuthenticated ? 'Account Profile' : 'Enter Account'}</span>
            </button>
          </div>
        </div>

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
            onOpenConnectModal={() => setIsConnectModalOpen(true)}
          />
        )}

        {/* ACCOUNT DETAIL VIEW */}
        {currentTab === 'ACCOUNT_DETAIL' && (
          selectedAccount ? (
            <AccountDetailView
              account={selectedAccount}
              onBack={() => {
                navigateTab('ACCOUNTS');
              }}
              onEditInAdmin={() => {
                if (isAdminAuthenticated) {
                  navigateTab('ADMIN');
                } else {
                  setAuthModalMode('admin');
                  setIsAuthModalOpen(true);
                }
              }}
            />
          ) : (
            /* Hydration fallback if account detail route had no selected account */
            <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center max-w-md mx-auto my-12 shadow-sm">
              <div className="h-12 w-12 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mb-1">
                Account Not Selected
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Please select an account from your ledger grid to view live metrics and 24-hour performance.
              </p>
              <button
                onClick={() => navigateTab('ACCOUNTS')}
                className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs"
              >
                Browse Accounts Grid
              </button>
            </div>
          )
        )}

        {/* ADMIN PANEL */}
        {currentTab === 'ADMIN' && (
          isAdminAuthenticated ? (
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
          ) : (
            /* Protected route fallback without redirect loop or blank screen */
            <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center max-w-md mx-auto my-12 shadow-sm">
              <div className="h-12 w-12 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mb-1">
                Admin Station Locked
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Administrative privileges are required to configure platforms, categories, targets, and account metadata.
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => {
                    setAuthModalMode('admin');
                    setIsAuthModalOpen(true);
                  }}
                  className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs"
                >
                  Unlock Admin Station
                </button>
                <button
                  onClick={() => navigateTab('OVERVIEW')}
                  className="py-2 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Return to Overview
                </button>
              </div>
            </div>
          )
        )}
      </main>

      {/* Live Top Notification Toast for Deltas & Warnings */}
      <TopNotificationToast />

      {/* Enter Account / Sign In / Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        defaultMode={authModalMode}
      />

      {/* Admin Password Gate Modal (Fallback) */}
      <AdminPasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={() => {
          setIsAdminAuthenticated(true);
          setUserRole('admin');
          setIsPasswordModalOpen(false);
          navigateTab('ADMIN');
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
