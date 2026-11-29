import React, { useState } from 'react';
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
import {
  ShieldCheck,
  LayoutDashboard,
  Activity,
  ChevronDown,
  Sun,
  Moon,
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

  // Theme Mode: Dark (Default) vs Light
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // App Data State
  const [accounts, setAccounts] = useState<SocialAccount[]>(INITIAL_ACCOUNTS);
  const [platforms, setPlatforms] = useState<Platform[]>(INITIAL_PLATFORMS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>(INITIAL_SUBDIVISIONS);
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);

  // Refresh State
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('2026-11-29 10:15 AM');

  // Trigger simulated API data refresh
  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setAccounts((prev) =>
        prev.map((acc) => ({
          ...acc,
          lastRefreshedAt: new Date().toISOString(),
          todayViews: acc.todayViews !== null ? acc.todayViews + Math.floor(Math.random() * 45) : null
        }))
      );
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (Live Synced)');
      setIsRefreshing(false);
    }, 900);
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
    <div
      className={`min-h-screen flex flex-col transition-colors duration-250 ${
        themeMode === 'light' ? 'light-mode bg-[#FBFDFB] text-[#0F172A]' : 'bg-[#0A0E11] text-[#F8FAFC]'
      }`}
      style={{
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)'
      }}
    >
      {/* Top Global Navigation Bar */}
      <header
        className="sticky top-0 z-40 w-full border-b transition-colors duration-200"
        style={{
          backgroundColor: 'var(--header-bg)',
          borderColor: 'var(--border-subtle)',
          backdropFilter: 'var(--glass-blur)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-20 py-2.5 sm:py-0 flex items-center justify-between gap-4">
          {/* Left: Brand Identity & Prominent Tagline */}
          <div
            onClick={() => setCurrentView('VIEWER')}
            className="flex items-center gap-3 sm:gap-4 cursor-pointer group min-w-0"
          >
            {/* Modern Geometric Logo */}
            <div className="h-11 w-11 rounded-xl flex items-center justify-center p-0.5 shadow-sm transition-transform duration-200 group-hover:scale-105 shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--accent-light), var(--accent-hover))'
              }}
            >
              <div
                className="h-full w-full rounded-[10px] flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-primary)' }}
              >
                <Activity className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              </div>
            </div>

            {/* Brand Title */}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight uppercase"
                  style={{ color: 'var(--text-primary)' }}
                >
                  AuraMetrics
                </span>
                <span
                  className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--accent-border)'
                  }}
                >
                  Enterprise SaaS
                </span>
              </div>
            </div>
          </div>

          {/* Center: View Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <button
              onClick={() => setCurrentView('VIEWER')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentView === 'VIEWER'
                  ? 'shadow-sm'
                  : 'hover:text-[var(--text-primary)]'
              }`}
              style={{
                backgroundColor: currentView === 'VIEWER' ? 'var(--btn-primary-bg)' : 'transparent',
                color: currentView === 'VIEWER' ? 'var(--btn-primary-text)' : 'var(--text-secondary)'
              }}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Fleet Dashboard</span>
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
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentView === 'ADMIN'
                  ? 'shadow-sm'
                  : 'hover:text-[var(--text-primary)]'
              }`}
              style={{
                backgroundColor: currentView === 'ADMIN' ? 'var(--btn-primary-bg)' : 'transparent',
                color: currentView === 'ADMIN' ? 'var(--btn-primary-text)' : 'var(--text-secondary)'
              }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Management</span>
            </button>
          </nav>

          {/* Right: Controls & Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              aria-label={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              {themeMode === 'dark' ? (
                <Sun className="w-4 h-4 text-emerald-400" />
              ) : (
                <Moon className="w-4 h-4 text-emerald-700" />
              )}
            </button>

            {/* Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-all text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold"
                  style={{
                    backgroundColor: userRole === 'admin' ? 'var(--accent-primary)' : 'var(--bg-muted)',
                    color: userRole === 'admin' ? '#FFFFFF' : 'var(--text-secondary)'
                  }}
                >
                  {userRole === 'admin' ? 'AD' : 'VW'}
                </div>
                <div className="text-left hidden sm:block">
                  <span className="block text-xs font-bold uppercase tracking-wider">
                    {userRole === 'admin' ? 'Administrator' : 'Viewer Mode'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {/* Role Dropdown Menu */}
              {isRoleDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-xl border shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)'
                  }}
                >
                  <div
                    className="px-3 py-1.5 text-xs uppercase font-bold tracking-wider border-b mb-1"
                    style={{
                      color: 'var(--text-muted)',
                      borderColor: 'var(--border-subtle)'
                    }}
                  >
                    Switch User Role
                  </div>

                  {/* 1. VIEWER */}
                  <button
                    onClick={() => {
                      setUserRole('viewer');
                      setIsAdminAuthenticated(false);
                      setCurrentView('VIEWER');
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between transition-colors ${
                      userRole === 'viewer'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Viewer Mode</span>
                    </div>
                    {userRole === 'viewer' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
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
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between transition-colors ${
                      userRole === 'admin'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Administrator</span>
                    </div>
                    {userRole === 'admin' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'VIEWER' && (
          <ViewerDashboard
            accounts={accounts}
            platforms={platforms}
            categories={categories}
            subdivisions={subdivisions}
            departments={INITIAL_DEPARTMENTS}
            tasks={tasks}
            onSelectAccount={handleSelectAccount}
            onRefresh={handleManualRefresh}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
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

      {/* Modern Enterprise Footer */}
      <footer
        className="border-t py-8 mt-12 transition-colors duration-200"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base tracking-tight" style={{ color: 'var(--text-primary)' }}>
              AuraMetrics
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Real-time Telemetry Live</span>
            </span>
            <span>&bull;</span>
            <span>Production Social Intelligence</span>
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
