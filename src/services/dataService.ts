import { supabase, isSupabaseConfigured } from './supabaseClient';
import { 
  SocialAccount, 
  Platform, 
  Category, 
  Subdivision, 
  Department, 
  DailyTask,
  IntegrationStatus 
} from '../types';
import { 
  INITIAL_ACCOUNTS, 
  INITIAL_PLATFORMS, 
  INITIAL_CATEGORIES, 
  INITIAL_SUBDIVISIONS, 
  INITIAL_DEPARTMENTS, 
  INITIAL_TASKS,
  INITIAL_INTEGRATIONS 
} from '../data/initialData';

export const dataService = {
  // Check if live Supabase is connected
  isLive: () => isSupabaseConfigured,

  // Fetch all accounts
  async getAccounts(): Promise<SocialAccount[]> {
    if (!supabase) return INITIAL_ACCOUNTS;

    try {
      const { data, error } = await supabase
        .from('social_accounts')
        .select(`
          *,
          platforms (name, slug),
          categories (name),
          subdivisions (name),
          account_targets (*),
          account_metrics_daily (*)
        `);

      if (error || !data || data.length === 0) {
        // Fallback to local accounts if table not yet migrated or empty
        return INITIAL_ACCOUNTS;
      }

      // Map Supabase rows to SocialAccount interface
      return data.map((row: any) => ({
        id: row.id,
        platformId: row.platform_id,
        platformName: row.platforms?.name || 'Platform',
        categoryId: row.category_id,
        categoryName: row.categories?.name || 'General',
        subdivisionId: row.subdivision_id,
        subdivisionName: row.subdivisions?.name,
        departmentId: row.department_id,
        accountName: row.account_name,
        publicUrl: row.public_url,
        rawPublicUrlFromSheet: row.raw_public_url_from_sheet,
        isUrlFlaggedForReview: row.is_url_flagged_for_review,
        channelId: row.channel_id,
        instagramId: row.instagram_id,
        instagramUsername: row.instagram_username,
        accountType: row.account_type,
        accountOwner: row.account_owner,
        inChargePerson: row.in_charge_person || 'Not Assigned',
        isActive: row.is_active,
        notes: row.notes,
        targets: {
          minLifetimeViews: row.account_targets?.min_lifetime_views,
          minSubscribers: row.account_targets?.min_subscribers,
          minLifetimePosts: row.account_targets?.min_lifetime_posts,
          dailyViewsTarget: row.account_targets?.daily_views_target,
          dailyPostsTarget: row.account_targets?.daily_posts_target,
          dailyFollowerGrowthTarget: row.account_targets?.daily_follower_growth_target,
        },
        dataSource: row.data_source || 'NOT_CONNECTED',
        lastRefreshedAt: row.last_refreshed_at,
        lifetimeSubscribers: row.account_metrics_daily?.[0]?.lifetime_subscribers ?? null,
        lifetimeViews: row.account_metrics_daily?.[0]?.lifetime_views ?? null,
        lifetimePosts: row.account_metrics_daily?.[0]?.lifetime_posts ?? null,
        todayViews: row.account_metrics_daily?.[0]?.views_today ?? null,
        todayPosts: row.account_metrics_daily?.[0]?.posts_today ?? null,
        todayGrowth: row.account_metrics_daily?.[0]?.follower_growth_today ?? null,
        history: INITIAL_ACCOUNTS.find(a => a.accountName === row.account_name)?.history || []
      }));
    } catch {
      return INITIAL_ACCOUNTS;
    }
  },

  // Fetch Platforms
  async getPlatforms(): Promise<Platform[]> {
    if (!supabase) return INITIAL_PLATFORMS;
    try {
      const { data, error } = await supabase.from('platforms').select('*');
      if (error || !data || data.length === 0) return INITIAL_PLATFORMS;
      return data.map((p: any) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        iconName: p.icon_name || 'Share2',
        color: p.color || '#E4BE69',
        supportsPrivateAuth: p.supports_private_auth,
        isActive: p.is_active,
        createdAt: p.created_at
      }));
    } catch {
      return INITIAL_PLATFORMS;
    }
  },

  // Fetch Categories
  async getCategories(): Promise<Category[]> {
    if (!supabase) return INITIAL_CATEGORIES;
    try {
      const { data, error } = await supabase.from('categories').select('*');
      if (error || !data || data.length === 0) return INITIAL_CATEGORIES;
      return data;
    } catch {
      return INITIAL_CATEGORIES;
    }
  },

  // Fetch Subdivisions
  async getSubdivisions(): Promise<Subdivision[]> {
    if (!supabase) return INITIAL_SUBDIVISIONS;
    try {
      const { data, error } = await supabase.from('subdivisions').select('*');
      if (error || !data || data.length === 0) return INITIAL_SUBDIVISIONS;
      return data.map((s: any) => ({
        id: s.id,
        categoryId: s.category_id,
        name: s.name,
        isActive: s.is_active
      }));
    } catch {
      return INITIAL_SUBDIVISIONS;
    }
  },

  // Fetch Tasks
  async getTasks(): Promise<DailyTask[]> {
    if (!supabase) return INITIAL_TASKS;
    try {
      const { data, error } = await supabase.from('tasks').select('*');
      if (error || !data || data.length === 0) return INITIAL_TASKS;
      return data.map((t: any) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        targetMetric: t.target_metric,
        targetValue: t.target_value,
        assignedToAccountId: t.assigned_to_account_id,
        assignedAccountName: INITIAL_ACCOUNTS.find(a => a.id === t.assigned_to_account_id)?.accountName,
        dueDate: t.due_date,
        status: t.status,
        completionValue: t.completion_value,
        createdAt: t.created_at
      }));
    } catch {
      return INITIAL_TASKS;
    }
  }
};
