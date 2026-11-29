-- ==============================================================================
-- PREMIUM SOCIAL MEDIA ANALYTICS WEBSITE - FULL DATABASE MIGRATION
-- Supports: Profiles, User Roles, Platforms, Categories, Subdivisions, Departments,
-- Social Accounts, Targets, Historical Daily Snapshots, Content Items, Tasks,
-- Integrations, Refresh Logs, Audit Logs, and Dashboard Settings.
-- Row Level Security (RLS) included.
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES & USER ROLES
CREATE TYPE app_role AS ENUM ('super_admin', 'admin', 'viewer');

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- 2. DYNAMIC PLATFORMS (Allows adding YouTube, Instagram, Facebook, X, LinkedIn, etc.)
CREATE TABLE IF NOT EXISTS public.platforms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon_name TEXT DEFAULT 'Share2',
  color TEXT DEFAULT '#E4BE69',
  supports_private_auth BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CATEGORIES & SUBDIVISIONS
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subdivisions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. DEPARTMENTS & TEAMS
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  head_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SOCIAL ACCOUNTS
CREATE TABLE IF NOT EXISTS public.social_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  subdivision_id UUID REFERENCES public.subdivisions(id) ON DELETE SET NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  account_name TEXT NOT NULL,
  public_url TEXT NOT NULL,
  raw_public_url_from_sheet TEXT,
  is_url_flagged_for_review BOOLEAN DEFAULT false,
  channel_id TEXT,
  instagram_id TEXT,
  instagram_username TEXT,
  account_type TEXT,
  account_owner TEXT,
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  data_source TEXT DEFAULT 'NOT_CONNECTED',
  last_refreshed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ACCOUNT TARGETS & THRESHOLDS (Configurable by Admin)
CREATE TABLE IF NOT EXISTS public.account_targets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE UNIQUE,
  min_lifetime_views BIGINT,
  min_subscribers BIGINT,
  min_lifetime_posts INT,
  daily_views_target BIGINT,
  daily_posts_target INT,
  daily_follower_growth_target INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. HISTORICAL DAILY SNAPSHOTS (For Trend and Health Analysis)
CREATE TABLE IF NOT EXISTS public.account_metrics_daily (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  lifetime_views BIGINT,
  lifetime_subscribers BIGINT,
  lifetime_posts INT,
  views_today BIGINT,
  posts_today INT,
  follower_growth_today INT,
  box1_status TEXT DEFAULT 'GREY',
  box2_status TEXT DEFAULT 'GREY',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (account_id, date)
);

-- 8. CONTENT ITEMS (Videos, Shorts, Reels, Posts)
CREATE TABLE IF NOT EXISTS public.content_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  external_content_id TEXT,
  title TEXT NOT NULL,
  thumbnail_url TEXT,
  url TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  views BIGINT DEFAULT 0,
  likes BIGINT DEFAULT 0,
  comments BIGINT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TASKS AND COMPLETION TRACKER
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  target_metric TEXT, -- 'POSTS', 'VIEWS', 'GROWTH', 'MANUAL'
  target_value NUMERIC,
  assigned_to_account_id UUID REFERENCES public.social_accounts(id) ON DELETE SET NULL,
  assigned_department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'COMPLETED', 'OVERDUE'
  completion_value NUMERIC DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. API INTEGRATION CONNECTIONS & SECRETS METADATA
CREATE TABLE IF NOT EXISTS public.integration_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE CASCADE,
  connection_type TEXT NOT NULL, -- 'YOUTUBE_DATA_V3', 'META_GRAPH', etc.
  status TEXT NOT NULL DEFAULT 'NOT_CONNECTED',
  details TEXT,
  is_configured BOOLEAN DEFAULT false,
  rate_limit_usage TEXT,
  last_checked_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. REFRESH LOGS
CREATE TABLE IF NOT EXISTS public.refresh_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE SET NULL,
  status TEXT NOT NULL, -- 'SUCCESS', 'FAILED', 'PARTIAL'
  message TEXT,
  items_refreshed INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. DASHBOARD SETTINGS
CREATE TABLE IF NOT EXISTS public.dashboard_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auto_refresh_interval_minutes INT DEFAULT 60,
  default_trend_period TEXT DEFAULT 'yesterday',
  theme_primary_color TEXT DEFAULT '#E4BE69',
  theme_background_color TEXT DEFAULT '#0A090E',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_social_accounts_platform ON public.social_accounts(platform_id);
CREATE INDEX IF NOT EXISTS idx_social_accounts_category ON public.social_accounts(category_id);
CREATE INDEX IF NOT EXISTS idx_metrics_daily_account_date ON public.account_metrics_daily(account_id, date);
CREATE INDEX IF NOT EXISTS idx_content_items_account_date ON public.content_items(account_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_due_status ON public.tasks(due_date, status);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subdivisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_metrics_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refresh_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_settings ENABLE ROW LEVEL SECURITY;

-- Helper functions to check roles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Viewers can read public accounts, metrics, tasks, and structures
CREATE POLICY "Public & Viewers can read platforms" ON public.platforms FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read subdivisions" ON public.subdivisions FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read departments" ON public.departments FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read social accounts" ON public.social_accounts FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read account targets" ON public.account_targets FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read metrics" ON public.account_metrics_daily FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read content" ON public.content_items FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read tasks" ON public.tasks FOR SELECT USING (true);

-- Only Admins and Super Admins can insert/update/delete
CREATE POLICY "Admins can manage accounts" ON public.social_accounts FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage targets" ON public.account_targets FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage platforms" ON public.platforms FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage subdivisions" ON public.subdivisions FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage tasks" ON public.tasks FOR ALL USING (public.is_admin());

-- Integrations and Audit Logs protected for Super Admins
CREATE POLICY "Super Admins can view integrations" ON public.integration_connections FOR ALL USING (public.is_super_admin());
CREATE POLICY "Super Admins can view audit logs" ON public.audit_logs FOR ALL USING (public.is_super_admin());
-- ==============================================================================
-- PREMIUM SOCIAL MEDIA ANALYTICS WEBSITE - FULL DATABASE MIGRATION
-- Supports: Profiles, User Roles, Platforms, Categories, Subdivisions, Departments,
-- Social Accounts, Targets, Historical Daily Snapshots, Content Items, Tasks,
-- Integrations, Refresh Logs, Audit Logs, and Dashboard Settings.
-- Row Level Security (RLS) included.
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES & USER ROLES
CREATE TYPE app_role AS ENUM ('super_admin', 'admin', 'viewer');

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- 2. DYNAMIC PLATFORMS (Allows adding YouTube, Instagram, Facebook, X, LinkedIn, etc.)
CREATE TABLE IF NOT EXISTS public.platforms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon_name TEXT DEFAULT 'Share2',
  color TEXT DEFAULT '#E4BE69',
  supports_private_auth BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CATEGORIES & SUBDIVISIONS
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subdivisions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. DEPARTMENTS & TEAMS
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  head_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SOCIAL ACCOUNTS
CREATE TABLE IF NOT EXISTS public.social_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  subdivision_id UUID REFERENCES public.subdivisions(id) ON DELETE SET NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  account_name TEXT NOT NULL,
  public_url TEXT NOT NULL,
  raw_public_url_from_sheet TEXT,
  is_url_flagged_for_review BOOLEAN DEFAULT false,
  channel_id TEXT,
  instagram_id TEXT,
  instagram_username TEXT,
  account_type TEXT,
  account_owner TEXT,
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  data_source TEXT DEFAULT 'NOT_CONNECTED',
  last_refreshed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ACCOUNT TARGETS & THRESHOLDS (Configurable by Admin)
CREATE TABLE IF NOT EXISTS public.account_targets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE UNIQUE,
  min_lifetime_views BIGINT,
  min_subscribers BIGINT,
  min_lifetime_posts INT,
  daily_views_target BIGINT,
  daily_posts_target INT,
  daily_follower_growth_target INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. HISTORICAL DAILY SNAPSHOTS (For Trend and Health Analysis)
CREATE TABLE IF NOT EXISTS public.account_metrics_daily (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  lifetime_views BIGINT,
  lifetime_subscribers BIGINT,
  lifetime_posts INT,
  views_today BIGINT,
  posts_today INT,
  follower_growth_today INT,
  box1_status TEXT DEFAULT 'GREY',
  box2_status TEXT DEFAULT 'GREY',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (account_id, date)
);

-- 8. CONTENT ITEMS (Videos, Shorts, Reels, Posts)
CREATE TABLE IF NOT EXISTS public.content_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  external_content_id TEXT,
  title TEXT NOT NULL,
  thumbnail_url TEXT,
  url TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  views BIGINT DEFAULT 0,
  likes BIGINT DEFAULT 0,
  comments BIGINT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TASKS AND COMPLETION TRACKER
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  target_metric TEXT, -- 'POSTS', 'VIEWS', 'GROWTH', 'MANUAL'
  target_value NUMERIC,
  assigned_to_account_id UUID REFERENCES public.social_accounts(id) ON DELETE SET NULL,
  assigned_department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'COMPLETED', 'OVERDUE'
  completion_value NUMERIC DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. API INTEGRATION CONNECTIONS & SECRETS METADATA
CREATE TABLE IF NOT EXISTS public.integration_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE CASCADE,
  connection_type TEXT NOT NULL, -- 'YOUTUBE_DATA_V3', 'META_GRAPH', etc.
  status TEXT NOT NULL DEFAULT 'NOT_CONNECTED',
  details TEXT,
  is_configured BOOLEAN DEFAULT false,
  rate_limit_usage TEXT,
  last_checked_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. REFRESH LOGS
CREATE TABLE IF NOT EXISTS public.refresh_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_id UUID REFERENCES public.platforms(id) ON DELETE SET NULL,
  status TEXT NOT NULL, -- 'SUCCESS', 'FAILED', 'PARTIAL'
  message TEXT,
  items_refreshed INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. DASHBOARD SETTINGS
CREATE TABLE IF NOT EXISTS public.dashboard_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auto_refresh_interval_minutes INT DEFAULT 60,
  default_trend_period TEXT DEFAULT 'yesterday',
  theme_primary_color TEXT DEFAULT '#E4BE69',
  theme_background_color TEXT DEFAULT '#0A090E',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_social_accounts_platform ON public.social_accounts(platform_id);
CREATE INDEX IF NOT EXISTS idx_social_accounts_category ON public.social_accounts(category_id);
CREATE INDEX IF NOT EXISTS idx_metrics_daily_account_date ON public.account_metrics_daily(account_id, date);
CREATE INDEX IF NOT EXISTS idx_content_items_account_date ON public.content_items(account_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_due_status ON public.tasks(due_date, status);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subdivisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_metrics_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refresh_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_settings ENABLE ROW LEVEL SECURITY;

-- Helper functions to check roles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Viewers can read public accounts, metrics, tasks, and structures
CREATE POLICY "Public & Viewers can read platforms" ON public.platforms FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read subdivisions" ON public.subdivisions FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read departments" ON public.departments FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read social accounts" ON public.social_accounts FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read account targets" ON public.account_targets FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read metrics" ON public.account_metrics_daily FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read content" ON public.content_items FOR SELECT USING (true);
CREATE POLICY "Public & Viewers can read tasks" ON public.tasks FOR SELECT USING (true);

-- Only Admins and Super Admins can insert/update/delete
CREATE POLICY "Admins can manage accounts" ON public.social_accounts FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage targets" ON public.account_targets FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage platforms" ON public.platforms FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage subdivisions" ON public.subdivisions FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage tasks" ON public.tasks FOR ALL USING (public.is_admin());

-- Integrations and Audit Logs protected for Super Admins
CREATE POLICY "Super Admins can view integrations" ON public.integration_connections FOR ALL USING (public.is_super_admin());
CREATE POLICY "Super Admins can view audit logs" ON public.audit_logs FOR ALL USING (public.is_super_admin());
