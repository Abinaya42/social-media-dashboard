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
import { ViewerDashboard } from './components/viewer/ViewerDashboard';
import { AccountDetailView } from './components/viewer/AccountDetailView';
import { AdminPanel } from './components/admin/AdminPanel';
import { AdminPasswordModal } from './components/admin/AdminPasswordModal';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';
import {
  ShieldCheck,
  LayoutDashboard,
  Activity,
  ChevronDown,
  CheckCircle2,
  Lock
} from 'lucide-react';

export function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<'VIEWER' | 'ADMIN' | 'ACCOUNT_DETAIL'>('VIEWER');
  const [selectedAccount, setSelectedAccount] = useState<SocialAccount | null>(null);

  // User Role Switcher: 'admin' | 'viewer'
  const [userRole, setUserRole] = useState<'admin' | 'viewer'>('viewer');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  // App Data State
  const [accounts, setAccounts] = useState<SocialAccount[]>(INITIAL_ACCOUNTS);
  const [platforms, setPlatforms] = useState<Platform[]>(INITIAL_PLATFORMS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>(INITIAL_SUBDIVISIONS);
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);

  // Real-Time & Live Telemetry State
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAutoSyncActive, setIsAutoSyncActive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  // Core refresh routine (Simulated telemetry + Supabase sync)
  const refreshTelemetry = useCallback(() => {
    setIsRefreshing(true);
    setAccounts((prev) =>
      prev.map((acc) => {
        // Increment metrics dynamically to represent live active streams
        const viewDelta = Math.floor(Math.random() * 25);
        const subDelta = Math.random() > 0.85 ? 1 : 0;
        return {
          ...acc,
          lastRefreshedAt: new Date().toISOString(),
          todayViews: acc.todayViews !== null ? acc.todayViews + viewDelta : null,
          lifetimeViews: acc.lifetimeViews !== null ? acc.lifetimeViews + viewDelta : null,
          todayGrowth: acc.todayGrowth !== null ? acc.todayGrowth + subDelta : null,
          lifetimeSubscribers: acc.lifetimeSubscribers !== null ? acc.lifetimeSubscribers + subDelta : null
        };
      })
    );
    setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    setTimeout(() => {
      setIsRefreshing(false);
    }, 400);
  }, []);

  // Real-Time Polling Effect: Auto-updates every 20 seconds when active
  useEffect(() => {
    if (!isAutoSyncActive) return;

    const interval = setInterval(() => {
      refreshTelemetry();
    }, 20000);

    return () => clearInterval(interval);
  }, [isAutoSyncActive, refreshTelemetry]);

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

  // Toggle Live Auto-Sync
  const toggleAutoSync = () => {
    setIsAutoSyncActive((prev) => !prev);
  };

  // Select Account to inspect internal detail page
  const handleSelectAccount = (account: SocialAccount) => {
    setSelectedAccount(account);
    setCurrentView('ACCOUNT_DETAIL');
  };

  // Admin Account Actions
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
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0F172A]">
      {/* Top Global Navigation Bar - Social Synce Clean Header */}
      <header className="sticky top-0 z-40 w-full bg-white/95 border-b border-slate-200 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2.5 sm:py-0 flex items-center justify-between gap-4">
          
          {/* Left: Brand Identity - Social Synce */}
          <div
            onClick={() => setCurrentView('VIEWER')}
            className="flex items-center gap-3 cursor-pointer group min-w-0"
          >
            {/* Crisp 1px Bordered Brand Icon */}
            <div className="h-10 w-10 rounded-lg bg-emerald-50 border border-emerald-300 flex items-center justify-center p-1 text-emerald-700 shadow-xs group-hover:bg-emerald-100 transition-colors shrink-0">
              <Activity className="w-5 h-5" />
            </div>

            {/* Brand Title: Social Synce */}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight uppercase text-slate-900">
                  Social Synce
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-300 shrink-0">
                  <span className={`w-2 h-2 rounded-full ${isAutoSyncActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  {isAutoSyncActive ? 'Live Synced' : 'Sync Paused'}
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 hidden sm:block">
                Social Fleet & Performance Intelligence
              </p>
            </div>
          </div>

          {/* Center: View Navigation (Fleet Grid vs Admin) */}
          <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-lg border border-slate-200 bg-slate-50">
            <button
              onClick={() => setCurrentView('VIEWER')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                currentView === 'VIEWER'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Fleet Grid</span>
            </button>

            <button
              onClick={() => {
                if (isAdminAuthenticated) {
                  setUserRole('admin');
                  setCurrentView('ADMIN');
                } else {
                  setIsPasswordModalOpen(true);
                }
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                currentView === 'ADMIN'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Management</span>
            </button>
          </nav>

          {/* Right: Live Telemetry Controls & User Role */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Auto-Sync Toggle Button: GREEN when active, RED when paused */}
            <button
              onClick={toggleAutoSync}
              title={isAutoSyncActive ? 'Click to Pause Live Auto-Sync' : 'Click to Start Live Auto-Sync'}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all ${
                isAutoSyncActive
                  ? 'btn-outline-green'
                  : 'btn-outline-red'
              }`}
            >
              {isAutoSyncActive ? (
                <>
                  <span className="pulse-dot-green" />
                  <span className="hidden sm:inline">LIVE ON (20s)</span>
                  <span className="sm:hidden">LIVE</span>
                </>
              ) : (
                <>
                  <span className="pulse-dot-red" />
                  <span className="hidden sm:inline">PAUSED</span>
                  <span className="sm:hidden">PAUSED</span>
                </>
              )}
            </button>

            {/* Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 transition-all text-xs font-bold text-slate-800"
              >
                <div
                  className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-extrabold ${
                    userRole === 'admin' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {userRole === 'admin' ? 'AD' : 'VW'}
                </div>
                <span className="hidden sm:inline">
                  {userRole === 'admin' ? 'Admin' : 'Viewer'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Role Dropdown Menu */}
              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white shadow-xl p-2 z-50 animate-in fade-in duration-100">
                  <div className="px-3 py-1.5 text-[11px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-100 mb-1">
                    Select Mode
                  </div>

                  {/* 1. VIEWER */}
                  <button
                    onClick={() => {
                      setUserRole('viewer');
                      setIsAdminAuthenticated(false);
                      setCurrentView('VIEWER');
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition-colors ${
                      userRole === 'viewer'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4 text-emerald-600" />
                      <span>Viewer Mode</span>
                    </div>
                    {userRole === 'viewer' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </button>

                  {/* 2. ADMIN */}
                  <button
                    onClick={() => {
                      setIsRoleDropdownOpen(false);
                      if (isAdminAuthenticated) {
                        setUserRole('admin');
                        setCurrentView('ADMIN');
                      } else {
                        setIsPasswordModalOpen(true);
                      }
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition-colors mt-1 ${
                      userRole === 'admin'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Administrator</span>
                    </div>
                    {userRole === 'admin' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentView === 'VIEWER' && (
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
            isAutoSyncActive={isAutoSyncActive}
            onToggleAutoSync={toggleAutoSync}
          />
        )}

        {currentView === 'ACCOUNT_DETAIL' && selectedAccount && (
          <AccountDetailView
            account={selectedAccount}
            onBack={() => {
              setIsAdminAuthenticated(false);
              setUserRole('viewer');
              setCurrentView('VIEWER');
            }}
            onEditInAdmin={() => {
              setIsPasswordModalOpen(true);
            }}
          />
        )}

        {currentView === 'ADMIN' && (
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

      {/* Social Synce Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-slate-900 uppercase tracking-tight">
              Social Synce
            </span>
            <span>&bull;</span>
            <span>Clean Fleet Grid Telemetry</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="pulse-dot-green" />
              <span>Real-Time Updates Active</span>
            </span>
            <span>&bull;</span>
            <span>Last Synced: <strong className="text-slate-900 font-mono tabular-nums">{lastUpdated}</strong></span>
          </div>
        </div>
      </footer>

      {/* Admin Password Gate Modal */}
      <AdminPasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={() => {
          setIsAdminAuthenticated(true);
          setUserRole('admin');
          setIsPasswordModalOpen(false);
          setCurrentView('ADMIN');
        }}
      />
    </div>
  );
}

export default App;
