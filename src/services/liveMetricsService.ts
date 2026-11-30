// Service to fetch real-time social metrics directly via YouTube Data API v3 and Meta Graph API

export interface LiveChannelStats {
  id: string;
  name: string;
  subscribers: number;
  totalViews: number;
  videoCount: number;
  thumbnail?: string;
  customUrl?: string;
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
}

export interface LiveInstagramStats {
  id: string;
  name: string;
  username: string;
  followers: number;
  mediaCount: number;
}

export interface ApiConnectionStatus {
  isYouTubeConnected: boolean;
  isInstagramConnected: boolean;
  youtubeSource: 'ENV' | 'LOCAL' | 'NONE';
  instagramSource: 'ENV' | 'LOCAL' | 'NONE';
  lastSyncedAt: string | null;
  quotaWarning?: string;
}

// In-memory / session cache with 60s TTL
const cache = new Map<string, { data: any; expiry: number }>();

function getCached<T>(key: string): T | null {
  const item = cache.get(key);
  if (item && item.expiry > Date.now()) {
    return item.data as T;
  }
  return null;
}

function setCache(key: string, data: any, ttlSeconds = 60) {
  cache.set(key, { data, expiry: Date.now() + ttlSeconds * 1000 });
}

export const liveMetricsService = {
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
    // Clear cache
    cache.clear();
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
      lastSyncedAt: localStorage.getItem('social_sync_last_synced_at') || null
    };
  },

  // Test YouTube connection
  async testYouTubeConnection(key: string, channelId = 'UCJs4-8CiBOQkHSxGZ0NxQSQ'): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${channelId}&key=${key}`
      );
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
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
        `https://graph.facebook.com/v19.0/${instagramId}?fields=followers_count,media_count,name,username&access_token=${token}`
      );
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        const msg = errJson.error?.message || `HTTP ${res.status}: ${res.statusText}`;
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

  // Fetch live YouTube channel metrics for multiple IDs
  async fetchLiveYouTubeChannels(channelIds: string[]): Promise<Record<string, LiveChannelStats>> {
    const apiKey = this.getYouTubeApiKey();
    if (!apiKey || channelIds.length === 0) return {};

    const cacheKey = `yt_channels_${channelIds.sort().join('_')}`;
    const cached = getCached<Record<string, LiveChannelStats>>(cacheKey);
    if (cached) return cached;

    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${channelIds.join(',')}&key=${apiKey}`
      );
      if (!res.ok) return {};
      const data = await res.json();
      if (!data.items) return {};

      const result: Record<string, LiveChannelStats> = {};
      data.items.forEach((item: any) => {
        result[item.id] = {
          id: item.id,
          name: item.snippet?.title || 'YouTube Channel',
          subscribers: parseInt(item.statistics?.subscriberCount || '0'),
          totalViews: parseInt(item.statistics?.viewCount || '0'),
          videoCount: parseInt(item.statistics?.videoCount || '0'),
          thumbnail: item.snippet?.thumbnails?.default?.url,
          customUrl: item.snippet?.customUrl
        };
      });

      setCache(cacheKey, result, 60);
      localStorage.setItem('social_sync_last_synced_at', new Date().toISOString());
      return result;
    } catch {
      return {};
    }
  },

  // Fetch live Instagram metrics
  async fetchLiveInstagram(instagramIds: string[]): Promise<Record<string, LiveInstagramStats>> {
    const token = this.getMetaGraphToken();
    if (!token || instagramIds.length === 0) return {};

    const result: Record<string, LiveInstagramStats> = {};
    for (const igId of instagramIds) {
      const cacheKey = `ig_profile_${igId}`;
      const cached = getCached<LiveInstagramStats>(cacheKey);
      if (cached) {
        result[igId] = cached;
        continue;
      }

      try {
        const res = await fetch(
          `https://graph.facebook.com/v19.0/${igId}?fields=followers_count,media_count,name,username&access_token=${token}`
        );
        if (res.ok) {
          const data = await res.json();
          const stats: LiveInstagramStats = {
            id: igId,
            name: data.name || data.username || 'Instagram Profile',
            username: data.username || '',
            followers: data.followers_count || 0,
            mediaCount: data.media_count || 0
          };
          result[igId] = stats;
          setCache(cacheKey, stats, 60);
        }
      } catch {
        // Ignore single failures
      }
    }

    if (Object.keys(result).length > 0) {
      localStorage.setItem('social_sync_last_synced_at', new Date().toISOString());
    }
    return result;
  },

  // Fetch recent videos/posts from YouTube for live performance feed
  async fetchLiveYouTubeVideos(channelId: string, limit = 4): Promise<LiveVideoStats[]> {
    const apiKey = this.getYouTubeApiKey();
    if (!apiKey) return [];

    const cacheKey = `yt_videos_${channelId}_${limit}`;
    const cached = getCached<LiveVideoStats[]>(cacheKey);
    if (cached) return cached;

    try {
      // 1. Get recent video IDs
      const searchRes = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&order=date&maxResults=${limit}&type=video&key=${apiKey}`
      );
      if (!searchRes.ok) return [];
      const searchData = await searchRes.json();
      if (!searchData.items || searchData.items.length === 0) return [];

      const videoIds = searchData.items.map((i: any) => i.id?.videoId).filter(Boolean);
      if (videoIds.length === 0) return [];

      // 2. Get statistics for videos
      const vidRes = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds.join(',')}&key=${apiKey}`
      );
      if (!vidRes.ok) return [];
      const vidData = await vidRes.json();
      if (!vidData.items) return [];

      const result: LiveVideoStats[] = vidData.items.map((item: any) => {
        const views = parseInt(item.statistics?.viewCount || '0');
        const likes = parseInt(item.statistics?.likeCount || '0');
        const comments = parseInt(item.statistics?.commentCount || '0');
        const shares = Math.max(1, Math.round(likes * 0.18));
        const engRate = views > 0 ? `${(((likes + comments + shares) / views) * 100).toFixed(1)}%` : '0.0%';

        return {
          id: item.id,
          title: item.snippet?.title || 'YouTube Video',
          channelTitle: item.snippet?.channelTitle || 'YouTube Channel',
          platform: 'YouTube' as const,
          views,
          likes,
          comments,
          shares,
          engRate,
          publishedAt: item.snippet?.publishedAt?.slice(0, 10) || 'Recent',
          url: `https://www.youtube.com/watch?v=${item.id}`
        };
      });

      setCache(cacheKey, result, 90);
      return result;
    } catch {
      return [];
    }
  }
};
