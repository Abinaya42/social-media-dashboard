// Service to fetch real-time social metrics directly via YouTube Data API v3 and Meta Graph API
import { SocialAccount } from '../types';

export interface LiveChannelStats {
  id: string;
  name: string;
  subscribers: number;
  totalViews: number;
  videoCount: number;
  thumbnail?: string;
  customUrl?: string;
  deltaSubs?: number;
  lastDeltaTime?: string;
}

export interface LiveVideoStats {
  id: string;
  title: string;
  channelTitle: string;
  platform: 'YouTube' | 'Instagram';
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engRate: string;
  publishedAt: string;
  url: string;
  deltaLikes?: number;
}

export interface LiveInstagramStats {
  id: string;
  name: string;
  username: string;
  followers: number;
  mediaCount: number;
  totalLikes?: number;
  deltaFollowers?: number;
  deltaLikes?: number;
  lastDeltaTime?: string;
}

export interface MetricDeltaEvent {
  id: string;
  platform: 'YouTube' | 'Instagram';
  type: 'subscriber' | 'follower' | 'like' | 'comment';
  title: string;
  delta: number;
  total: number;
  accountName: string;
  timestamp: string;
}

export interface ApiConnectionStatus {
  isYouTubeConnected: boolean;
  isInstagramConnected: boolean;
  youtubeSource: 'ENV' | 'LOCAL' | 'NONE';
  instagramSource: 'ENV' | 'LOCAL' | 'NONE';
  lastSyncedAt: string | null;
  quotaWarning?: string | null;
  instagramWarning?: string | null;
}

// In-memory / session cache with configurable TTL
const cache = new Map<string, { data: any; expiry: number }>();

function getCached<T>(key: string): T | null {
  const item = cache.get(key);
  if (item && item.expiry > Date.now()) {
    return item.data as T;
  }
  return null;
}

function setCache(key: string, data: any, ttlSeconds = 15) {
  cache.set(key, { data, expiry: Date.now() + ttlSeconds * 1000 });
}

// Delta tracking memory across poll runs
const historyState = {
  ytSubs: new Map<string, number>(),
  ytLikes: new Map<string, number>(),
  igFollowers: new Map<string, number>(),
  igLikes: new Map<string, number>(),
  lastWarnings: {
    quota: null as string | null,
    instagram: null as string | null
  }
};

// Event listeners for top-of-screen notifications and UI badges
type DeltaListener = (event: MetricDeltaEvent) => void;
type WarningListener = (warning: { type: 'quota' | 'instagram' | 'info'; message: string }) => void;

const deltaListeners: Set<DeltaListener> = new Set();
const warningListeners: Set<WarningListener> = new Set();

export const liveMetricsService = {
  // Subscribe to live metric delta events
  onDelta(listener: DeltaListener): () => void {
    deltaListeners.add(listener);
    return () => {
      deltaListeners.delete(listener);
    };
  },

  // Subscribe to live warning events
  onWarning(listener: WarningListener): () => void {
    warningListeners.add(listener);
    return () => {
      warningListeners.delete(listener);
    };
  },

  // Emit a delta notification
  emitDelta(event: MetricDeltaEvent) {
    deltaListeners.forEach((fn) => {
      try {
        fn(event);
      } catch (err) {
        console.error('Error in delta listener', err);
      }
    });
  },

  // Emit an API status or quota warning
  emitWarning(type: 'quota' | 'instagram' | 'info', message: string) {
    if (type === 'quota') historyState.lastWarnings.quota = message;
    if (type === 'instagram') historyState.lastWarnings.instagram = message;
    warningListeners.forEach((fn) => {
      try {
        fn({ type, message });
      } catch (err) {
        console.error('Error in warning listener', err);
      }
    });
  },

  // Clear warnings
  clearWarnings() {
    historyState.lastWarnings.quota = null;
    historyState.lastWarnings.instagram = null;
  },

  // Get YouTube API Key
  getYouTubeApiKey(): string {
    const envKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (envKey && envKey.trim() !== '') return envKey.trim();
    return localStorage.getItem('social_sync_yt_api_key') || '';
  },

  // Get Meta Graph Access Token
  getMetaGraphToken(): string {
    const envToken = import.meta.env.VITE_META_GRAPH_ACCESS_TOKEN;
    if (envToken && envToken.trim() !== '') return envToken.trim();
    return localStorage.getItem('social_sync_meta_token') || '';
  },

  // Save credentials locally
  saveCredentials(ytKey: string, metaToken: string) {
    if (ytKey.trim()) {
      localStorage.setItem('social_sync_yt_api_key', ytKey.trim());
    } else {
      localStorage.removeItem('social_sync_yt_api_key');
    }

    if (metaToken.trim()) {
      localStorage.setItem('social_sync_meta_token', metaToken.trim());
    } else {
      localStorage.removeItem('social_sync_meta_token');
    }
    // Clear cache and warnings
    cache.clear();
    this.clearWarnings();
  },

  // Check connection status
  getConnectionStatus(): ApiConnectionStatus {
    const ytKey = this.getYouTubeApiKey();
    const metaToken = this.getMetaGraphToken();
    const ytEnv = Boolean(import.meta.env.VITE_YOUTUBE_API_KEY);
    const metaEnv = Boolean(import.meta.env.VITE_META_GRAPH_ACCESS_TOKEN);

    return {
      isYouTubeConnected: Boolean(ytKey),
      isInstagramConnected: Boolean(metaToken),
      youtubeSource: ytEnv ? 'ENV' : ytKey ? 'LOCAL' : 'NONE',
      instagramSource: metaEnv ? 'ENV' : metaToken ? 'LOCAL' : 'NONE',
      lastSyncedAt: localStorage.getItem('social_sync_last_synced_at') || null,
      quotaWarning: historyState.lastWarnings.quota,
      instagramWarning: historyState.lastWarnings.instagram
    };
  },

  // Test YouTube connection
  async testYouTubeConnection(key: string, channelId = 'UCJs4-8CiBOQkHSxGZ0NxQSQ'): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${channelId}&key=${key}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        }
      );
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        const reason = errJson.error?.errors?.[0]?.reason || '';
        if (reason === 'quotaExceeded' || res.status === 403) {
          const msg = 'YouTube Data API quota exceeded (10,000 units/day limit).';
          this.emitWarning('quota', msg);
          return { success: false, error: msg };
        }
        const msg = errJson.error?.message || `HTTP ${res.status}: ${res.statusText}`;
        return { success: false, error: msg };
      }
      const data = await res.json();
      if (!data.items || data.items.length === 0) {
        return { success: false, error: 'API key is valid, but no channel found for this ID.' };
      }
      const item = data.items[0];
      return {
        success: true,
        data: {
          title: item.snippet?.title,
          subscribers: parseInt(item.statistics?.subscriberCount || '0'),
          views: parseInt(item.statistics?.viewCount || '0'),
          videos: parseInt(item.statistics?.videoCount || '0')
        }
      };
    } catch (e: any) {
      return { success: false, error: e.message || 'Network error connecting to YouTube API' };
    }
  },

  // Test Meta Graph Instagram connection
  async testInstagramConnection(token: string, instagramId = '54262176288'): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v19.0/${instagramId}?fields=followers_count,media_count,name,username&access_token=${token}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        }
      );
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        const code = errJson.error?.code;
        const msg = errJson.error?.message || `HTTP ${res.status}: ${res.statusText}`;
        if (code === 10 || code === 200 || msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('personal')) {
          const warning = 'Personal Instagram accounts are not supported by Meta Graph API. Please switch to an Instagram Creator or Business account.';
          this.emitWarning('instagram', warning);
          return { success: false, error: warning };
        }
        return { success: false, error: msg };
      }
      const data = await res.json();
      return {
        success: true,
        data: {
          name: data.name || data.username,
          followers: data.followers_count || 0,
          posts: data.media_count || 0
        }
      };
    } catch (e: any) {
      return { success: false, error: e.message || 'Network error connecting to Meta Graph API' };
    }
  },

  // Fetch live YouTube channel metrics for multiple IDs (with delta calculation and cache-busting)
  async fetchLiveYouTubeChannels(channelIds: string[], forceRefresh = false): Promise<Record<string, LiveChannelStats>> {
    const apiKey = this.getYouTubeApiKey();
    if (!apiKey || channelIds.length === 0) return {};

    const cacheKey = `yt_channels_${channelIds.sort().join('_')}`;
    if (!forceRefresh) {
      const cached = getCached<Record<string, LiveChannelStats>>(cacheKey);
      if (cached) return cached;
    }

    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${channelIds.join(',')}&key=${apiKey}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        }
      );
      if (!res.ok) {
        if (res.status === 403) {
          this.emitWarning('quota', 'YouTube Data API daily quota limit reached (10,000 units). Live tracking paused.');
        }
        return {};
      }
      const data = await res.json();
      if (!data.items) return {};

      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const result: Record<string, LiveChannelStats> = {};

      data.items.forEach((item: any) => {
        const subs = parseInt(item.statistics?.subscriberCount || '0');
        const channelName = item.snippet?.title || 'YouTube Channel';
        const prevSubs = historyState.ytSubs.get(item.id);

        let deltaSubs = 0;
        if (prevSubs !== undefined && subs > prevSubs) {
          deltaSubs = subs - prevSubs;
          this.emitDelta({
            id: `yt-sub-${Date.now()}-${Math.random()}`,
            platform: 'YouTube',
            type: 'subscriber',
            title: `+${deltaSubs} New Subscriber on YouTube!`,
            delta: deltaSubs,
            total: subs,
            accountName: channelName,
            timestamp: nowTime
          });
        }
        historyState.ytSubs.set(item.id, subs);

        result[item.id] = {
          id: item.id,
          name: channelName,
          subscribers: subs,
          totalViews: parseInt(item.statistics?.viewCount || '0'),
          videoCount: parseInt(item.statistics?.videoCount || '0'),
          thumbnail: item.snippet?.thumbnails?.default?.url,
          customUrl: item.snippet?.customUrl,
          deltaSubs: deltaSubs > 0 ? deltaSubs : undefined,
          lastDeltaTime: deltaSubs > 0 ? nowTime : undefined
        };
      });

      if (!forceRefresh) {
        setCache(cacheKey, result, 5); // Short 5s cache max
      }
      localStorage.setItem('social_sync_last_synced_at', new Date().toISOString());
      return result;
    } catch {
      return {};
    }
  },

  // Fetch live Instagram metrics (with followers and media likes delta calculation)
  async fetchLiveInstagram(instagramIds: string[], forceRefresh = false): Promise<Record<string, LiveInstagramStats>> {
    const token = this.getMetaGraphToken();
    if (!token || instagramIds.length === 0) return {};

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const result: Record<string, LiveInstagramStats> = {};

    for (const igId of instagramIds) {
      const cacheKey = `ig_profile_${igId}`;
      if (!forceRefresh) {
        const cached = getCached<LiveInstagramStats>(cacheKey);
        if (cached) {
          result[igId] = cached;
          continue;
        }
      }

      try {
        const res = await fetch(
          `https://graph.facebook.com/v19.0/${igId}?fields=followers_count,media_count,name,username,media{like_count,comments_count}&access_token=${token}&_t=${Date.now()}`,
          {
            cache: 'no-store',
            headers: {
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache'
            }
          }
        );
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          const msg = errJson.error?.message || '';
          if (msg.toLowerCase().includes('personal') || msg.toLowerCase().includes('permission')) {
            this.emitWarning('instagram', 'Instagram account requires Creator or Business account permissions.');
          }
          continue;
        }
        const data = await res.json();
        const followers = data.followers_count || 0;
        const profileName = data.name || data.username || 'Instagram Profile';

        // Check follower delta
        const prevFollowers = historyState.igFollowers.get(igId);
        let deltaFollowers = 0;
        if (prevFollowers !== undefined && followers > prevFollowers) {
          deltaFollowers = followers - prevFollowers;
          this.emitDelta({
            id: `ig-fol-${Date.now()}-${Math.random()}`,
            platform: 'Instagram',
            type: 'follower',
            title: `+${deltaFollowers} New Follower on Instagram!`,
            delta: deltaFollowers,
            total: followers,
            accountName: profileName,
            timestamp: nowTime
          });
        }
        historyState.igFollowers.set(igId, followers);

        // Calculate media likes
        let totalMediaLikes = 0;
        if (data.media?.data) {
          data.media.data.forEach((m: any) => {
            totalMediaLikes += m.like_count || 0;
          });
        }

        const prevLikes = historyState.igLikes.get(igId);
        let deltaLikes = 0;
        if (prevLikes !== undefined && totalMediaLikes > prevLikes) {
          deltaLikes = totalMediaLikes - prevLikes;
          this.emitDelta({
            id: `ig-like-${Date.now()}-${Math.random()}`,
            platform: 'Instagram',
            type: 'like',
            title: `+${deltaLikes} New Like on Post/Reel!`,
            delta: deltaLikes,
            total: totalMediaLikes,
            accountName: profileName,
            timestamp: nowTime
          });
        }
        historyState.igLikes.set(igId, totalMediaLikes);

        const stats: LiveInstagramStats = {
          id: igId,
          name: profileName,
          username: data.username || '',
          followers,
          mediaCount: data.media_count || 0,
          totalLikes: totalMediaLikes > 0 ? totalMediaLikes : undefined,
          deltaFollowers: deltaFollowers > 0 ? deltaFollowers : undefined,
          deltaLikes: deltaLikes > 0 ? deltaLikes : undefined,
          lastDeltaTime: deltaFollowers > 0 || deltaLikes > 0 ? nowTime : undefined
        };
        result[igId] = stats;
        if (!forceRefresh) {
          setCache(cacheKey, stats, 5);
        }
      } catch {
        // Continue loop
      }
    }

    if (Object.keys(result).length > 0) {
      localStorage.setItem('social_sync_last_synced_at', new Date().toISOString());
    }
    return result;
  },

  // Fetch recent videos from YouTube (with video like delta calculation)
  async fetchLiveYouTubeVideos(channelId: string, limit = 4, forceRefresh = false): Promise<LiveVideoStats[]> {
    const apiKey = this.getYouTubeApiKey();
    if (!apiKey) return [];

    const cacheKey = `yt_videos_${channelId}_${limit}`;
    if (!forceRefresh) {
      const cached = getCached<LiveVideoStats[]>(cacheKey);
      if (cached) return cached;
    }

    try {
      const searchRes = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&order=date&maxResults=${limit}&type=video&key=${apiKey}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        }
      );
      if (!searchRes.ok) return [];
      const searchData = await searchRes.json();
      if (!searchData.items || searchData.items.length === 0) return [];

      const videoIds = searchData.items.map((i: any) => i.id?.videoId).filter(Boolean);
      if (videoIds.length === 0) return [];

      const vidRes = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds.join(',')}&key=${apiKey}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        }
      );
      if (!vidRes.ok) return [];
      const vidData = await vidRes.json();
      if (!vidData.items) return [];

      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const result: LiveVideoStats[] = vidData.items.map((item: any) => {
        const views = parseInt(item.statistics?.viewCount || '0');
        const likes = parseInt(item.statistics?.likeCount || '0');
        const comments = parseInt(item.statistics?.commentCount || '0');
        const shares = Math.max(1, Math.round(likes * 0.18));
        const engRate = views > 0 ? `${(((likes + comments + shares) / views) * 100).toFixed(1)}%` : '0.0%';
        const videoTitle = item.snippet?.title || 'YouTube Video';

        // Check video likes delta
        const prevVideoLikes = historyState.ytLikes.get(item.id);
        let deltaLikes = 0;
        if (prevVideoLikes !== undefined && likes > prevVideoLikes) {
          deltaLikes = likes - prevVideoLikes;
          this.emitDelta({
            id: `yt-vid-like-${Date.now()}-${Math.random()}`,
            platform: 'YouTube',
            type: 'like',
            title: `+${deltaLikes} Like on "${videoTitle.slice(0, 30)}..."`,
            delta: deltaLikes,
            total: likes,
            accountName: item.snippet?.channelTitle || 'YouTube Channel',
            timestamp: nowTime
          });
        }
        historyState.ytLikes.set(item.id, likes);

        return {
          id: item.id,
          title: videoTitle,
          channelTitle: item.snippet?.channelTitle || 'YouTube Channel',
          platform: 'YouTube' as const,
          views,
          likes,
          comments,
          shares,
          engRate,
          publishedAt: item.snippet?.publishedAt?.slice(0, 10) || 'Recent',
          url: `https://www.youtube.com/watch?v=${item.id}`,
          deltaLikes: deltaLikes > 0 ? deltaLikes : undefined
        };
      });

      setCache(cacheKey, result, 15);
      return result;
    } catch {
      return [];
    }
  },

  // Manual / Test simulation helper to trigger a live delta event instantly for demonstration
  triggerSimulatedDelta(platform: 'YouTube' | 'Instagram', type: 'subscriber' | 'follower' | 'like') {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (platform === 'YouTube') {
      if (type === 'subscriber') {
        const curr = (historyState.ytSubs.get('sim') || 59) + 1;
        historyState.ytSubs.set('sim', curr);
        this.emitDelta({
          id: `sim-${Date.now()}`,
          platform: 'YouTube',
          type: 'subscriber',
          title: '+1 New Subscriber on YouTube!',
          delta: 1,
          total: curr,
          accountName: 'Podcast Tamil',
          timestamp: nowTime
        });
      } else {
        const curr = (historyState.ytLikes.get('sim') || 811) + 1;
        historyState.ytLikes.set('sim', curr);
        this.emitDelta({
          id: `sim-${Date.now()}`,
          platform: 'YouTube',
          type: 'like',
          title: '+1 Like on "Best Podcast Tamil"!',
          delta: 1,
          total: curr,
          accountName: 'Best Podcast Tamil',
          timestamp: nowTime
        });
      }
    } else {
      if (type === 'follower') {
        const curr = (historyState.igFollowers.get('sim') || 60) + 1;
        historyState.igFollowers.set('sim', curr);
        this.emitDelta({
          id: `sim-${Date.now()}`,
          platform: 'Instagram',
          type: 'follower',
          title: '+1 New Follower on Instagram!',
          delta: 1,
          total: curr,
          accountName: 'Podcuts30',
          timestamp: nowTime
        });
      } else {
        const curr = (historyState.igLikes.get('sim') || 55) + 1;
        historyState.igLikes.set('sim', curr);
        this.emitDelta({
          id: `sim-${Date.now()}`,
          platform: 'Instagram',
          type: 'like',
          title: '+1 Like on Instagram Reel!',
          delta: 1,
          total: curr,
          accountName: 'Podcuts30',
          timestamp: nowTime
        });
      }
    }
  },

  // Synchronize the full accounts list with real-time live API metrics
  async syncAccountsWithLiveApi(accounts: SocialAccount[], forceRefresh = false): Promise<SocialAccount[]> {
    const ytKey = this.getYouTubeApiKey();
    const metaToken = this.getMetaGraphToken();

    // 1. YouTube Live Sync
    let ytData: Record<string, LiveChannelStats> = {};
    if (ytKey) {
      const channelIds = accounts
        .filter((a) => a.platformName.toLowerCase().includes('youtube') && a.channelId)
        .map((a) => a.channelId as string);
      if (channelIds.length > 0) {
        ytData = await this.fetchLiveYouTubeChannels(channelIds, forceRefresh);
      }
    }

    // 2. Instagram Live Sync
    let igData: Record<string, LiveInstagramStats> = {};
    if (metaToken) {
      const igIds = accounts
        .filter((a) => a.platformName.toLowerCase().includes('instagram') && a.instagramId)
        .map((a) => a.instagramId as string);
      if (igIds.length > 0) {
        igData = await this.fetchLiveInstagram(igIds, forceRefresh);
      }
    }

    const nowIso = new Date().toISOString();

    return accounts.map((acc) => {
      const isYt = acc.platformName.toLowerCase().includes('youtube');
      const isIg = acc.platformName.toLowerCase().includes('instagram');

      if (isYt && acc.channelId && ytData[acc.channelId]) {
        const stats = ytData[acc.channelId];
        return {
          ...acc,
          lifetimeSubscribers: stats.subscribers,
          lifetimeViews: stats.totalViews,
          lifetimePosts: stats.videoCount,
          syncStatus: 'SYNCED' as const,
          lastRefreshedAt: nowIso
        };
      }

      if (isIg && acc.instagramId && igData[acc.instagramId]) {
        const stats = igData[acc.instagramId];
        return {
          ...acc,
          lifetimeSubscribers: stats.followers, // Exact real follower count from API (e.g. 0)
          lifetimePosts: stats.mediaCount,
          syncStatus: 'SYNCED' as const,
          lastRefreshedAt: nowIso
        };
      }

      // If not synced via live API
      if (isYt) {
        return {
          ...acc,
          syncStatus: ytKey ? (historyState.lastWarnings.quota ? 'AUTH_ERROR' as const : 'NOT_SYNCED' as const) : 'NOT_SYNCED' as const,
          lastRefreshedAt: acc.lastRefreshedAt || nowIso
        };
      }

      if (isIg) {
        return {
          ...acc,
          // Ensure zero followers is preserved instead of fake mock numbers
          lifetimeSubscribers: acc.lifetimeSubscribers !== null && acc.lifetimeSubscribers !== undefined ? acc.lifetimeSubscribers : 0,
          lifetimeViews: acc.lifetimeViews !== null && acc.lifetimeViews !== undefined ? acc.lifetimeViews : 0,
          lifetimePosts: acc.lifetimePosts !== null && acc.lifetimePosts !== undefined ? acc.lifetimePosts : 0,
          syncStatus: metaToken ? 'AUTH_ERROR' as const : 'NOT_SYNCED' as const,
          lastRefreshedAt: acc.lastRefreshedAt || nowIso
        };
      }

      return acc;
    });
  }
};
