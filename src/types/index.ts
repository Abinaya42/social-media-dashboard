export type HealthStatus = 'GREEN' | 'RED' | 'GREY';

export interface HealthBoxResult {
  status: HealthStatus;
  label: string; // 'HEALTHY' | 'TARGET ACHIEVED' | 'NEEDS ATTENTION' | 'BELOW TARGET' | 'NOT CONFIGURED' | 'DATA UNAVAILABLE'
  reason: string;
  actual?: number | string | null;
  target?: number | string | null;
  metricName?: string;
}

export interface TwoBoxHealth {
  box1: HealthBoxResult; // Lifetime Health
  box2: HealthBoxResult; // Today's Activity (MANDATORY RULE: If Box 1 is RED, Box 2 MUST ALWAYS BE RED)
}

export type TrendDirection = 'UP' | 'DOWN' | 'NEUTRAL';

export interface MetricTrend {
  current: number | null;
  previous: number | null;
  percentageChange: number | null;
  direction: TrendDirection;
  isPositive: boolean; // Based on whether higher is better for this metric
  periodLabel: string; // e.g., "vs yesterday", "vs last 7d"
}

export interface Platform {
  id: string;
  name: string; // YouTube, Instagram, etc.
  slug: string;
  iconName: string;
  color: string;
  supportsPrivateAuth: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  platformId?: string;
  description?: string;
  isActive: boolean;
}

export interface Subdivision {
  id: string;
  categoryId: string;
  name: string;
  isActive: boolean;
}

export interface Department {
  id: string;
  name: string;
  headName?: string;
}

export interface AccountTargets {
  // Lifetime targets
  minLifetimeViews?: number;
  minSubscribers?: number;
  minLifetimePosts?: number;
  // Daily targets
  dailyViewsTarget?: number;
  dailyPostsTarget?: number;
  dailyFollowerGrowthTarget?: number;
}

export interface SocialAccount {
  id: string;
  platformId: string;
  platformName: string;
  categoryId: string;
  categoryName: string;
  subdivisionId?: string;
  subdivisionName?: string;
  departmentId?: string;
  departmentName?: string;
  accountName: string;
  publicUrl: string;
  rawPublicUrlFromSheet?: string;
  isUrlFlaggedForReview?: boolean;
  channelId?: string; // YouTube Channel ID (e.g. UC...)
  instagramId?: string; // Meta Graph ID / Profile ID
  instagramUsername?: string;
  accountType?: string;
  accountOwner?: string;
  inChargePerson?: string; // Responsible In-Charge Person for this channel/page
  isActive: boolean;
  notes?: string;
  targets: AccountTargets;
  dataSource: 'PUBLIC_API' | 'OAUTH_PRIVATE' | 'OFFLINE_SNAPSHOT' | 'NOT_CONNECTED';
  syncStatus?: 'SYNCED' | 'NOT_SYNCED' | 'AUTH_ERROR';
  lastRefreshedAt: string | null;

  // Real or Snapshot analytics values
  lifetimeSubscribers: number | null;
  lifetimeViews: number | null;
  lifetimePosts: number | null;

  todayViews: number | null;
  todayPosts: number | null;
  todayGrowth: number | null;
  liveDeltaViews?: number;
  slotId?: string;

  // Content items
  topContent?: ContentItem[];
  recentContent?: ContentItem[];
  
  // Historical snapshots (for trend calculation)
  history: DailyMetricSnapshot[];
}

export interface DailyMetricSnapshot {
  date: string; // YYYY-MM-DD
  views: number;
  subscribers: number;
  postsCount: number;
  newFollowersToday: number;
  viewsToday: number;
  postsToday: number;
}

export interface ContentItem {
  id: string;
  accountId: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;
  views: number;
  likes: number;
  comments: number;
  url: string;
}

export type TaskStatus = 'PENDING' | 'COMPLETED' | 'OVERDUE' | 'CANCELLED';

export interface DailyTask {
  id: string;
  title: string;
  description?: string;
  targetMetric?: 'POSTS' | 'VIEWS' | 'GROWTH' | 'MANUAL';
  targetValue?: number;
  assignedToAccountId?: string;
  assignedAccountName?: string;
  assignedDepartmentId?: string;
  dueDate: string;
  status: TaskStatus;
  completedAt?: string;
  completionValue?: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  details: string;
  timestamp: string;
}

export interface IntegrationStatus {
  id: string;
  platform: 'YOUTUBE' | 'INSTAGRAM' | 'OTHER';
  name: string;
  status: 'CONNECTED' | 'PARTIALLY_CONNECTED' | 'NOT_CONNECTED' | 'ERROR';
  details: string;
  credentialsConfigured: boolean;
  rateLimitUsage?: string;
  lastChecked: string;
}
