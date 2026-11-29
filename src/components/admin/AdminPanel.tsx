import React, { useState } from 'react';
import {
  SocialAccount,
  Platform,
  Category,
  Subdivision,
  Department,
  DailyTask,
  IntegrationStatus
} from '../../types';
import {
  ShieldAlert,
  Layers,
  FolderTree,
  Users,
  CheckSquare,
  Plug,
  FileSpreadsheet,
  History,
  Plus,
  Trash2,
  Edit2,
  Upload,
  UserCheck
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface Props {
  accounts: SocialAccount[];
  platforms: Platform[];
  categories: Category[];
  subdivisions: Subdivision[];
  departments: Department[];
  tasks: DailyTask[];
  integrations: IntegrationStatus[];
  onSaveAccount: (account: SocialAccount) => void;
  onDeleteAccount: (id: string) => void;
  onAddPlatform: (platform: Platform) => void;
  onAddCategory: (category: Category) => void;
  onAddSubdivision: (subdivision: Subdivision) => void;
  onAddTask: (task: DailyTask) => void;
  onImportAccounts: (imported: SocialAccount[]) => void;
  userRole: 'super_admin' | 'admin' | 'viewer';
}

export const AdminPanel: React.FC<Props> = ({
  accounts,
  platforms,
  categories,
  subdivisions,
  departments,
  tasks,
  integrations,
  onSaveAccount,
  onDeleteAccount,
  onAddPlatform,
  onAddCategory,
  onAddSubdivision,
  onAddTask,
  onImportAccounts,
  userRole
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'ACCOUNTS'
    | 'PLATFORMS'
    | 'CATEGORIES'
    | 'SUBDIVISIONS'
    | 'TASKS'
    | 'INTEGRATIONS'
    | 'IMPORT'
    | 'AUDIT'
  >('ACCOUNTS');

  // Account editing modal state
  const [editingAccount, setEditingAccount] = useState<SocialAccount | null>(null);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  // Form states for creating platform/category
  const [newPlatformName, setNewPlatformName] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newSubdivisionName, setNewSubdivisionName] = useState('');
  const [selectedCatForSub, setSelectedCatForSub] = useState(categories[0]?.id || '');

  // Task form state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAccount, setNewTaskAccount] = useState(accounts[0]?.id || '');
  const [newTaskMetric, setNewTaskMetric] = useState<'POSTS' | 'VIEWS' | 'GROWTH' | 'MANUAL'>('POSTS');
  const [newTaskValue, setNewTaskValue] = useState<number>(1);

  // Import feedback
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const isSuperAdmin = userRole === 'super_admin';

  // Open modal for new account
  const handleCreateNewAccount = () => {
    const emptyAccount: SocialAccount = {
      id: `acc-manual-${Date.now()}`,
      platformId: platforms[0]?.id || 'plat-yt',
      platformName: platforms[0]?.name || 'YouTube',
      categoryId: categories[0]?.id || 'cat-podcast',
      categoryName: categories[0]?.name || 'Podcast',
      accountName: '',
      publicUrl: '',
      channelId: '',
      instagramId: '',
      instagramUsername: '',
      accountType: 'Creator',
      accountOwner: 'Team',
      inChargePerson: '',
      isActive: true,
      targets: {
        minLifetimeViews: 100000,
        minSubscribers: 5000,
        dailyViewsTarget: 1000,
        dailyPostsTarget: 1,
        dailyFollowerGrowthTarget: 20
      },
      dataSource: 'NOT_CONNECTED',
      lastRefreshedAt: null,
      lifetimeSubscribers: null,
      lifetimeViews: null,
      lifetimePosts: null,
      todayViews: null,
      todayPosts: null,
      todayGrowth: null,
      history: []
    };
    setEditingAccount(emptyAccount);
    setIsAccountModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    if (!editingAccount.accountName) {
      alert('Account name is required');
      return;
    }

    const plat = platforms.find((p) => p.id === editingAccount.platformId);
    const cat = categories.find((c) => c.id === editingAccount.categoryId);
    const sub = subdivisions.find((s) => s.id === editingAccount.subdivisionId);

    const updated: SocialAccount = {
      ...editingAccount,
      platformName: plat ? plat.name : editingAccount.platformName,
      categoryName: cat ? cat.name : editingAccount.categoryName,
      subdivisionName: sub ? sub.name : editingAccount.subdivisionName
    };

    onSaveAccount(updated);
    setIsAccountModalOpen(false);
    setEditingAccount(null);
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const sheetName = wb.SheetNames[0];
        const sheet = wb.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });

        if (data.length <= 1) {
          setImportNotice('File has no account rows.');
          return;
        }

        const importedList: SocialAccount[] = [];
        let skippedExamples = 0;

        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          if (!row || row.length === 0 || !row[0]) continue;

          const platform = String(row[0] || '').trim();
          const category = String(row[1] || '').trim();
          const subdivision = String(row[2] || '').trim();
          const name = String(row[3] || '').trim();
          const publicUrl = String(row[4] || '').trim();
          const channelOrInstaId = String(row[5] || '').trim();
          const instaUsername = String(row[6] || '').trim();

          if (name.toLowerCase().includes('example')) {
            skippedExamples++;
            continue;
          }

          let cleanUrl = publicUrl;
          let isFlagged = false;
          let channelId = '';
          let instagramId = '';

          if (platform.toLowerCase().includes('youtube')) {
            channelId = channelOrInstaId;
            if (!cleanUrl.startsWith('http')) {
              isFlagged = true;
              cleanUrl = channelId ? `https://www.youtube.com/channel/${channelId}` : '';
            }
          } else if (platform.toLowerCase().includes('instagram')) {
            instagramId = channelOrInstaId;
          }

          const newAcc: SocialAccount = {
            id: `imported-${Date.now()}-${i}`,
            platformId: platform.toLowerCase().includes('youtube') ? 'plat-yt' : 'plat-ig',
            platformName: platform,
            categoryId: 'cat-podcast',
            categoryName: category || 'Default Category',
            subdivisionName: subdivision || undefined,
            accountName: name,
            publicUrl: cleanUrl,
            rawPublicUrlFromSheet: publicUrl,
            isUrlFlaggedForReview: isFlagged,
            channelId: channelId || undefined,
            instagramId: instagramId || undefined,
            instagramUsername: instaUsername || undefined,
            isActive: true,
            targets: {
              minLifetimeViews: 500000,
              minSubscribers: 10000,
              dailyViewsTarget: 3000,
              dailyPostsTarget: 1,
              dailyFollowerGrowthTarget: 50
            },
            dataSource: 'NOT_CONNECTED',
            lastRefreshedAt: null,
            lifetimeSubscribers: null,
            lifetimeViews: null,
            lifetimePosts: null,
            todayViews: null,
            todayPosts: null,
            todayGrowth: null,
            history: []
          };

          importedList.push(newAcc);
        }

        onImportAccounts(importedList);
        setImportNotice(`Successfully processed and imported ${importedList.length} accounts. Skipped ${skippedExamples} example rows.`);
      } catch (err: any) {
        setImportNotice(`Error parsing Excel file: ${err.message}`);
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <div className="flex items-center gap-2">
            <span
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-primary)'
              }}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Role: {userRole.replace('_', ' ').toUpperCase()}</span>
            </span>
          </div>
          <h1
            className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Enterprise Administration & Fleet Management
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            Configure dynamic platforms, categories, social properties, threshold targets, and API connectors
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCreateNewAccount}
            className="btn-primary text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Social Account</span>
          </button>
        </div>
      </div>

      {/* Admin Module Tabs */}
      <div
        className="flex items-center gap-2 border-b pb-1 overflow-x-auto"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {[
          { id: 'ACCOUNTS', label: 'Accounts', icon: <Users className="w-4 h-4" /> },
          { id: 'PLATFORMS', label: 'Platforms', icon: <Layers className="w-4 h-4" /> },
          { id: 'CATEGORIES', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
          { id: 'TASKS', label: 'Tasks & Targets', icon: <CheckSquare className="w-4 h-4" /> },
          { id: 'INTEGRATIONS', label: 'API Integrations', icon: <Plug className="w-4 h-4" /> },
          { id: 'IMPORT', label: 'Excel Import', icon: <FileSpreadsheet className="w-4 h-4" /> },
          { id: 'AUDIT', label: 'Audit Log', icon: <History className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-bold tracking-wider uppercase border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent hover:text-[var(--text-primary)]'
            }`}
            style={{
              color: activeTab === tab.id ? 'var(--accent-primary)' : 'var(--text-muted)'
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB: ACCOUNTS MANAGEMENT */}
      {activeTab === 'ACCOUNTS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Fleet Accounts ({accounts.length})
            </h3>
            <span className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Manage live connections, targets, and public URLs
            </span>
          </div>

          <div
            className="rounded-2xl border overflow-hidden shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[850px]">
                <thead
                  className="uppercase tracking-wider border-b text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)'
                  }}
                >
                  <tr>
                    <th className="py-3.5 px-4">Account Name</th>
                    <th className="py-3.5 px-4">In-Charge Person</th>
                    <th className="py-3.5 px-4">Platform</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Channel / Profile ID</th>
                    <th className="py-3.5 px-4">Daily Views Target</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-medium" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                  {accounts.map((acc) => (
                    <tr key={acc.id} className="hover:opacity-85 transition-opacity">
                      <td className="py-3 px-4">
                        <div className="font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                          {acc.accountName}
                          {acc.isUrlFlaggedForReview && (
                            <span className="px-2 py-0.5 rounded text-[11px] bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                              URL Flagged
                            </span>
                          )}
                        </div>
                        <div className="text-xs truncate max-w-xs opacity-60">{acc.publicUrl}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="px-2.5 py-0.5 rounded-md text-xs font-bold border inline-flex items-center gap-1"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent-border)',
                            color: 'var(--accent-primary)'
                          }}
                        >
                          <UserCheck className="w-3 h-3" />
                          <span>{acc.inChargePerson || 'Not Assigned'}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold">{acc.platformName}</td>
                      <td className="py-3 px-4 opacity-75">{acc.categoryName}</td>
                      <td className="py-3 px-4 font-mono text-xs opacity-75">
                        {acc.channelId || acc.instagramId || 'None'}
                      </td>
                      <td className="py-3 px-4 font-bold" style={{ color: 'var(--accent-primary)' }}>
                        {acc.targets.dailyViewsTarget?.toLocaleString() ?? 'Unset'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${
                            acc.isActive
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20'
                          }`}
                        >
                          {acc.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingAccount(acc);
                              setIsAccountModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                            style={{ color: 'var(--accent-primary)' }}
                            title="Edit Account and Targets"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete account ${acc.accountName}?`)) {
                                onDeleteAccount(acc.id);
                              }
                            }}
                            className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-500 transition-colors"
                            title="Delete Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PLATFORMS */}
      {activeTab === 'PLATFORMS' && (
        <div className="space-y-4">
          <div
            className="rounded-2xl border p-6 shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <h3 className="text-base font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-primary)' }}>
              Add New Dynamic Social Media Platform
            </h3>
            <p className="text-xs sm:text-sm font-medium mb-4" style={{ color: 'var(--text-muted)' }}>
              Allows dynamic expansion (e.g. TikTok, Threads, LinkedIn, X, Facebook) without code alterations.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Platform name (e.g. TikTok, Threads)..."
                value={newPlatformName}
                onChange={(e) => setNewPlatformName(e.target.value)}
                className="flex-1 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm transition-all focus:outline-none focus:border-[var(--accent-primary)]"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
              <button
                onClick={() => {
                  if (!newPlatformName.trim()) return;
                  const newP: Platform = {
                    id: `plat-${Date.now()}`,
                    name: newPlatformName,
                    slug: newPlatformName.toLowerCase().replace(/\s+/g, '-'),
                    iconName: 'Share2',
                    color: '#10B981',
                    supportsPrivateAuth: true,
                    isActive: true,
                    createdAt: new Date().toISOString()
                  };
                  onAddPlatform(newP);
                  setNewPlatformName('');
                }}
                className="btn-primary text-xs sm:text-sm"
              >
                Add Platform
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {platforms.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border p-5 shadow-sm"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{p.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    Active
                  </span>
                </div>
                <div className="mt-2 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>Slug: {p.slug}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {activeTab === 'CATEGORIES' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Category creator */}
            <div
              className="rounded-2xl border p-6 shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <h3 className="text-base font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-primary)' }}>
                Create Category
              </h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Category Name (e.g., Interviews, Tech Spotlight)..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[var(--accent-primary)]"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)'
                  }}
                />
                <button
                  onClick={() => {
                    if (!newCategoryName.trim()) return;
                    onAddCategory({
                      id: `cat-${Date.now()}`,
                      name: newCategoryName,
                      isActive: true
                    });
                    setNewCategoryName('');
                  }}
                  className="btn-primary w-full text-xs sm:text-sm"
                >
                  Save Category
                </button>
              </div>
            </div>

            {/* Subdivision creator */}
            <div
              className="rounded-2xl border p-6 shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <h3 className="text-base font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-primary)' }}>
                Create Subdivision
              </h3>
              <div className="space-y-3">
                <select
                  value={selectedCatForSub}
                  onChange={(e) => setSelectedCatForSub(e.target.value)}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)'
                  }}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      Category: {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Subdivision Name (e.g. Tamil Crew, Global Clips)..."
                  value={newSubdivisionName}
                  onChange={(e) => setNewSubdivisionName(e.target.value)}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)'
                  }}
                />
                <button
                  onClick={() => {
                    if (!newSubdivisionName.trim()) return;
                    onAddSubdivision({
                      id: `sub-${Date.now()}`,
                      categoryId: selectedCatForSub,
                      name: newSubdivisionName,
                      isActive: true
                    });
                    setNewSubdivisionName('');
                  }}
                  className="btn-secondary w-full text-xs sm:text-sm"
                >
                  Save Subdivision
                </button>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border p-6 shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-secondary)' }}>
              Existing Categories & Assigned Subdivisions
            </h4>
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {categories.map((c) => (
                <div key={c.id} className="py-4">
                  <div className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{c.name}</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {subdivisions
                      .filter((s) => s.categoryId === c.id)
                      .map((sub) => (
                        <span
                          key={sub.id}
                          className="px-3 py-1 rounded-full text-xs font-bold border"
                          style={{
                            backgroundColor: 'var(--bg-secondary)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {sub.name}
                        </span>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: TASKS AND TARGETS */}
      {activeTab === 'TASKS' && (
        <div className="space-y-4">
          <div
            className="rounded-2xl border p-6 shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <h3 className="text-base font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-primary)' }}>
              Assign Daily Target Task
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Task description (e.g. Publish 2 Videos)..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="col-span-1 sm:col-span-3 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
              <select
                value={newTaskAccount}
                onChange={(e) => setNewTaskAccount(e.target.value)}
                className="rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.accountName}
                  </option>
                ))}
              </select>
              <select
                value={newTaskMetric}
                onChange={(e) => setNewTaskMetric(e.target.value as any)}
                className="rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="POSTS">Target Metric: Posts Published</option>
                <option value="VIEWS">Target Metric: Daily Views</option>
                <option value="GROWTH">Target Metric: New Followers</option>
                <option value="MANUAL">Target Metric: Manual Task</option>
              </select>
              <input
                type="number"
                value={newTaskValue}
                onChange={(e) => setNewTaskValue(Number(e.target.value))}
                placeholder="Target count..."
                className="rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
            <button
              onClick={() => {
                if (!newTaskTitle.trim()) return;
                const acc = accounts.find((a) => a.id === newTaskAccount);
                const t: DailyTask = {
                  id: `task-${Date.now()}`,
                  title: newTaskTitle,
                  assignedToAccountId: newTaskAccount,
                  assignedAccountName: acc?.accountName,
                  targetMetric: newTaskMetric,
                  targetValue: newTaskValue,
                  dueDate: new Date().toISOString().split('T')[0],
                  status: 'PENDING',
                  createdAt: new Date().toISOString()
                };
                onAddTask(t);
                setNewTaskTitle('');
              }}
              className="mt-4 btn-primary text-xs sm:text-sm"
            >
              Assign Target Task
            </button>
          </div>

          <div
            className="rounded-2xl border p-6 shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <h4 className="text-sm font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
              Active Task Queue ({tasks.length})
            </h4>
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {tasks.map((task) => (
                <div key={task.id} className="py-3 flex items-center justify-between text-xs sm:text-sm">
                  <div>
                    <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{task.title}</span>
                    <span className="ml-2 font-medium" style={{ color: 'var(--text-muted)' }}>
                      [{task.assignedAccountName || 'General'}]
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${
                      task.status === 'COMPLETED'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: API INTEGRATIONS */}
      {activeTab === 'INTEGRATIONS' && (
        <div className="space-y-4">
          <div
            className="rounded-2xl border p-6 shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <h3 className="text-base font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-primary)' }}>
              API Connector Architecture & Secrets Status
            </h3>
            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Official connectors for YouTube Data API v3 and Meta Graph API. Secrets are kept server-side in Supabase Edge Functions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {integrations.map((integ) => (
              <div
                key={integ.id}
                className="rounded-2xl border p-6 shadow-sm"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{integ.name}</h4>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${
                      integ.status === 'CONNECTED'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : integ.status === 'PARTIALLY_CONNECTED'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                        : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20'
                    }`}
                  >
                    {integ.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                  {integ.details}
                </p>
                {integ.rateLimitUsage && (
                  <div className="mt-3 text-xs font-mono font-bold" style={{ color: 'var(--accent-primary)' }}>
                    Quota usage: {integ.rateLimitUsage}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: EXCEL IMPORT */}
      {activeTab === 'IMPORT' && (
        <div
          className="rounded-2xl border p-6 sm:p-8 space-y-5 shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-primary)'
              }}
            >
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
                Import Accounts from Excel / CSV
              </h3>
              <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                Upload your structured spreadsheet with accounts, channels, and targets.
              </p>
            </div>
          </div>

          <div
            className="rounded-2xl border-2 border-dashed p-10 text-center"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              id="excel-file-upload"
              onChange={handleExcelUpload}
              className="hidden"
            />
            <label
              htmlFor="excel-file-upload"
              className="btn-primary cursor-pointer text-xs sm:text-sm"
            >
              <Upload className="w-4 h-4" />
              <span>Choose Excel File</span>
            </label>
            <p className="mt-3 text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Excludes example rows automatically, flags text in place of URLs, and builds official channel links.
            </p>
          </div>

          {importNotice && (
            <div
              className="p-4 rounded-xl border text-xs sm:text-sm font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-primary)'
              }}
            >
              {importNotice}
            </div>
          )}
        </div>
      )}

      {/* TAB: AUDIT LOG */}
      {activeTab === 'AUDIT' && (
        <div
          className="rounded-2xl border p-6 shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <h3 className="text-base font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-primary)' }}>
            System Audit & Target Adjustment History
          </h3>
          <div className="space-y-2.5 text-xs sm:text-sm font-mono">
            <div
              className="p-3.5 rounded-xl border flex flex-wrap justify-between items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)'
              }}
            >
              <span>[2026-11-29 10:15] Super Admin imported initial 10 accounts from Excel</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">SUCCESS</span>
            </div>
            <div
              className="p-3.5 rounded-xl border flex flex-wrap justify-between items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)'
              }}
            >
              <span>[2026-11-29 09:40] Auto-constructed YouTube channel URLs for 4 accounts with flagged text</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">REVIEWED</span>
            </div>
            <div
              className="p-3.5 rounded-xl border flex flex-wrap justify-between items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)'
              }}
            >
              <span>[2026-11-29 09:00] Daily snapshot synchronization completed</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">SUCCESS</span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ACCOUNT EDIT / CREATE */}
      {isAccountModalOpen && editingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div
            className="w-full max-w-2xl rounded-2xl border p-6 sm:p-8 shadow-2xl my-8 transition-all"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--card-shadow)'
            }}
          >
            <h3 className="text-xl font-extrabold mb-5" style={{ color: 'var(--text-primary)' }}>
              {editingAccount.accountName ? `Edit ${editingAccount.accountName}` : 'Add New Social Property'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-5 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase font-bold text-xs tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Account Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAccount.accountName}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, accountName: e.target.value })
                    }
                    className="w-full rounded-xl border px-3.5 py-2.5 focus:outline-none focus:border-[var(--accent-primary)] font-medium"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                <div>
                  <label className="block uppercase font-bold text-xs tracking-wider mb-1.5" style={{ color: 'var(--accent-primary)' }}>
                    In-Charge Person (Responsible Lead) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Arun Kumar, Soundarriya..."
                    value={editingAccount.inChargePerson || ''}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, inChargePerson: e.target.value })
                    }
                    className="w-full rounded-xl border px-3.5 py-2.5 focus:outline-none focus:border-[var(--accent-primary)] font-bold"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                <div>
                  <label className="block uppercase font-bold text-xs tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Platform *
                  </label>
                  <select
                    value={editingAccount.platformId}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, platformId: e.target.value })
                    }
                    className="w-full rounded-xl border px-3.5 py-2.5 font-medium"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  >
                    {platforms.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block uppercase font-bold text-xs tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Category
                  </label>
                  <select
                    value={editingAccount.categoryId}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, categoryId: e.target.value })
                    }
                    className="w-full rounded-xl border px-3.5 py-2.5 font-medium"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block uppercase font-bold text-xs tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Public Profile URL
                  </label>
                  <input
                    type="text"
                    value={editingAccount.publicUrl}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, publicUrl: e.target.value })
                    }
                    className="w-full rounded-xl border px-3.5 py-2.5 font-medium"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                <div>
                  <label className="block uppercase font-bold text-xs tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    YouTube Channel ID (e.g. UC...)
                  </label>
                  <input
                    type="text"
                    value={editingAccount.channelId || ''}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, channelId: e.target.value })
                    }
                    className="w-full rounded-xl border px-3.5 py-2.5 font-mono text-xs"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                <div>
                  <label className="block uppercase font-bold text-xs tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Instagram ID / Username
                  </label>
                  <input
                    type="text"
                    value={editingAccount.instagramUsername || editingAccount.instagramId || ''}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, instagramUsername: e.target.value })
                    }
                    className="w-full rounded-xl border px-3.5 py-2.5 font-mono text-xs"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>
              </div>

              {/* TARGETS CONFIGURATION (CRUCIAL FOR BOX 1 & BOX 2) */}
              <div className="pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--accent-primary)' }}>
                  Health System Benchmarks & Targets
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                      Min Lifetime Views (Box 1)
                    </label>
                    <input
                      type="number"
                      value={editingAccount.targets.minLifetimeViews || ''}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          targets: {
                            ...editingAccount.targets,
                            minLifetimeViews: Number(e.target.value) || undefined
                          }
                        })
                      }
                      className="w-full rounded-xl border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                      Min Subscribers (Box 1)
                    </label>
                    <input
                      type="number"
                      value={editingAccount.targets.minSubscribers || ''}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          targets: {
                            ...editingAccount.targets,
                            minSubscribers: Number(e.target.value) || undefined
                          }
                        })
                      }
                      className="w-full rounded-xl border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                      Daily Views Target (Box 2)
                    </label>
                    <input
                      type="number"
                      value={editingAccount.targets.dailyViewsTarget || ''}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          targets: {
                            ...editingAccount.targets,
                            dailyViewsTarget: Number(e.target.value) || undefined
                          }
                        })
                      }
                      className="w-full rounded-xl border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                      Daily Posts Target (Box 2)
                    </label>
                    <input
                      type="number"
                      value={editingAccount.targets.dailyPostsTarget || ''}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          targets: {
                            ...editingAccount.targets,
                            dailyPostsTarget: Number(e.target.value) || undefined
                          }
                        })
                      }
                      className="w-full rounded-xl border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                      Daily Growth Target (Box 2)
                    </label>
                    <input
                      type="number"
                      value={editingAccount.targets.dailyFollowerGrowthTarget || ''}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          targets: {
                            ...editingAccount.targets,
                            dailyFollowerGrowthTarget: Number(e.target.value) || undefined
                          }
                        })
                      }
                      className="w-full rounded-xl border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="btn-secondary text-xs sm:text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs sm:text-sm"
                >
                  Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
