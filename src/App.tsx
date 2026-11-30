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
  LayoutGrid,
  ChevronDown,
  CheckCircle2,
  Lock,
  RotateCw,
  Play,
  Square,
  Clock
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

  // Initialize accounts with sequential Slot IDs (#01, #02, #03...)
  const [accounts, setAccounts] = useState<SocialAccount[]>(() =>
    INITIAL_ACCOUNTS.map((acc, idx) => ({
      ...acc,
      slotId: `#${String(idx + 1).padStart(2, '0')}`,
      liveDeltaViews: 0
    }))
  );

  const [platforms, setPlatforms] = useState<Platform[]>(INITIAL_PLATFORMS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>(INITIAL_SUBDIVISIONS);
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);

  // Real-Time Polling & Tick Timing
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAutoSyncActive, setIsAutoSyncActive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  // Telemetry refresh tick: calculates live deltas and updates counts
  const refreshTelemetry = useCallback(() => {
    setIsRefreshing(true);
    setAccounts((prev) =>
      prev.map((acc) => {
        const delta = Math.floor(Math.random() * 24) + 1;
        const subDelta = Math.random() > 0.88 ? 1 : 0;
        return {
          ...acc,
          liveDeltaViews: delta,
          lastRefreshedAt: new Date().toISOString(),
          todayViews: acc.todayViews !== null ? acc.todayViews + delta : null,
          lifetimeViews: acc.lifetimeViews !== null ? acc.lifetimeViews + delta : null,
          todayGrowth: acc.todayGrowth !== null ? acc.todayGrowth + subDelta : null,
          lifetimeSubscribers: acc.lifetimeSubscribers !== null ? acc.lifetimeSubscribers + subDelta : null
        };
      })
    );
    setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    setTimeout(() => {
      setIsRefreshing(false);
    }, 350);
  }, []);

  // Polling loop: updates every 20 seconds when active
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

  const toggleAutoSync = () => {
    setIsAutoSyncActive((prev) => !prev);
  };

  const handleSelectAccount = (account: SocialAccount) => {
    setSelectedAccount(account);
    setCurrentView('ACCOUNT_DETAIL');
  };

  const handleSaveAccount = (account: SocialAccount) => {
    setAccounts((prev) => {
      const exists = prev.some((a) => a.id === account.id);
      if (exists) {
        return prev.map((a) => (a.id === account.id ? account : a));
      }
      return [
        {
          ...account,
          slotId: `#${String(prev.length + 1).padStart(2, '0')}`,
          liveDeltaViews: 0
        },
        ...prev
      ];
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
    const slotted = imported.map((acc, i) => ({
      ...acc,
      slotId: `#${String(accounts.length + i + 1).padStart(2, '0')}`,
      liveDeltaViews: 0
    }));
    setAccounts((prev) => [...slotted, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] text-[#0B1320]">
      {/* Top Operations Header - Industrial Worksheet / Manual Station Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-[#D7E2D7]">
        {/* Top Operational Status Strip */}
        <div className="bg-[#EDF3ED] border-b border-[#D7E2D7] px-4 sm:px-6 lg:px-8 py-1 text-[11px] font-mono-nums flex items-center justify-between text-[#27364B]">
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#15803D] uppercase tracking-wider">
              STATION: SOCIAL SYNCE // REGISTER 2.4
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-600">
              DISPATCH: <strong className="text-slate-900">{accounts.length} ACTIVE UNITS</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className={isAutoSyncActive ? 'ping-green-manual' : 'ping-red-manual'} />
              <span className="font-bold uppercase tracking-wider">
                {isAutoSyncActive ? 'TELEMETRY: LIVE POLLING' : 'TELEMETRY: PAUSED'}
              </span>
            </div>
            <span className="text-slate-400">|</span>
            <div className="flex items-center gap-1 text-slate-700">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{lastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Primary Station Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
          
          {/* Brand Mark: Geometric Synchronizer Mark + Bold Name */}
          <div
            onClick={() => setCurrentView('VIEWER')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            {/* Custom Geometric Brand Mark */}
            <div className="h-9 w-9 rounded border border-[#15803D] bg-[#F0FDF4] flex items-center justify-center font-mono-nums font-bold text-xs text-[#15803D] shadow-xs group-hover:bg-[#DCFCE7] transition-colors">
              [SY]
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight uppercase text-slate-900 font-mono-nums">
                  Social Synce
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] uppercase tracking-wider">
                  Verified
                </span>
              </div>
              <p className="text-[10px] font-mono-nums uppercase tracking-widest text-slate-500 hidden sm:block">
                Manual Fleet Operations &bull; Realtime Ledger
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Structured Worksheet Selectors */}
          <nav className="flex items-center gap-1 border border-[#D7E2D7] bg-[#F6F9F6] p-0.5 rounded">
            <button
              onClick={() => setCurrentView('VIEWER')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-nums font-bold uppercase tracking-wider transition-all ${
                currentView === 'VIEWER'
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>[01] Fleet Register</span>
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
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-nums font-bold uppercase tracking-wider transition-all ${
                currentView === 'ADMIN'
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>[02] Admin Station</span>
            </button>
          </nav>

          {/* Real-Time Tactile Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Auto-Sync Toggle: Red when active to halt, Green when halted to resume */}
            <button
              onClick={toggleAutoSync}
              className={isAutoSyncActive ? 'btn-tactile-outline-red' : 'btn-tactile-outline-green'}
              title={isAutoSyncActive ? 'Halt Telemetry Polling' : 'Resume Telemetry Polling'}
            >
              {isAutoSyncActive ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  <span className="hidden sm:inline">HALT TICK</span>
                  <span className="sm:hidden">HALT</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span className="hidden sm:inline">RESUME TICK</span>
                  <span className="sm:hidden">START</span>
                </>
              )}
            </button>

            {/* Manual Sync Telemetry Button */}
            <button
              onClick={refreshTelemetry}
              disabled={isRefreshing}
              className="btn-tactile-green"
              title="Trigger immediate sync update"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isRefreshing ? 'SYNCING...' : 'SYNC TICK'}</span>
            </button>

            {/* Operator Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="btn-tactile-neutral font-mono-nums flex items-center gap-1.5"
              >
                <span>{userRole === 'admin' ? 'OP:ADMIN' : 'OP:VIEW'}</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded border border-[#D7E2D7] bg-white shadow-lg p-1.5 z-50">
                  <div className="px-2 py-1 text-[10px] font-mono-nums font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
                    Select Operator Role
                  </div>

                  <button
                    onClick={() => {
                      setUserRole('viewer');
                      setIsAdminAuthenticated(false);
                      setCurrentView('VIEWER');
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono-nums font-bold flex items-center justify-between ${
                      userRole === 'viewer'
                        ? 'bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>Viewer Mode</span>
                    {userRole === 'viewer' && <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />}
                  </button>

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
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono-nums font-bold flex items-center justify-between mt-1 ${
                      userRole === 'admin'
                        ? 'bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>Administrator</span>
                    {userRole === 'admin' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Lock className="w-3 h-3 text-slate-400" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Work Surface */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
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

      {/* Manual Operations Ledger Footer */}
      <footer className="border-t border-[#D7E2D7] bg-white py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono-nums text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 uppercase tracking-wider">
              SOCIAL SYNCE // FLEET REGISTER
            </span>
            <span>&bull;</span>
            <span>SPEC: INDUSTRIAL LEDGER</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="ping-green-manual" />
              <span className="text-slate-700 font-bold">REALTIME PROTOCOL ENGAGED</span>
            </span>
            <span>&bull;</span>
            <span>LAST VERIFIED TICK: <strong className="text-slate-900">{lastUpdated}</strong></span>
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
