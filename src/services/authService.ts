import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface UserSession {
  isAuthenticated: boolean;
  userType: 'guest' | 'admin' | 'supabase_user';
  email?: string;
  name?: string;
  role: 'viewer' | 'admin';
  lastLoginAt?: string;
}

const SESSION_STORAGE_KEY = 'social_synce_user_session';

export const authService = {
  // Get currently saved session from localStorage or Supabase
  getCurrentSession(): UserSession {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return {
      isAuthenticated: false,
      userType: 'guest',
      role: 'viewer'
    };
  },

  // Save session to localStorage
  saveSession(session: UserSession) {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Non-blocking
    }
  },

  // Clear session
  clearSession() {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Non-blocking
    }
  },

  // Initialize and check for active Supabase session or OAuth redirect callback
  async initAuth(): Promise<{ session: UserSession; message?: string }> {
    // 1. Check for OAuth hash or code callback in URL
    const hash = window.location.hash;
    const search = window.location.search;

    if (isSupabaseConfigured && supabase) {
      try {
        // If OAuth returned tokens in hash
        if (hash.includes('access_token=') || search.includes('code=')) {
          const { data, error } = await supabase.auth.getSession();
          if (data?.session?.user) {
            const user = data.session.user;
            const newSession: UserSession = {
              isAuthenticated: true,
              userType: 'supabase_user',
              email: user.email || 'user@socialsynce.com',
              name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
              role: user.user_metadata?.role === 'admin' ? 'admin' : 'viewer',
              lastLoginAt: new Date().toISOString()
            };
            this.saveSession(newSession);
            // Clean up the hash/query without reloading
            if (window.history.replaceState) {
              window.history.replaceState(null, '', window.location.pathname);
            }
            return { session: newSession, message: `Welcome back, ${newSession.email}!` };
          }
          if (error) {
            console.warn('OAuth callback notice:', error.message);
          }
        }

        // Check existing Supabase session
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          const user = data.session.user;
          const userSession: UserSession = {
            isAuthenticated: true,
            userType: 'supabase_user',
            email: user.email,
            name: user.user_metadata?.full_name || user.email?.split('@')[0],
            role: user.user_metadata?.role === 'admin' ? 'admin' : 'viewer',
            lastLoginAt: new Date().toISOString()
          };
          this.saveSession(userSession);
          return { session: userSession };
        }
      } catch (err: any) {
        console.warn('Supabase session lookup completed with fallback:', err?.message);
      }
    }

    // 2. Return local persisted session or default guest session
    return { session: this.getCurrentSession() };
  },

  // 1-Click Guest / Demo Account Entry
  enterAsGuest(): UserSession {
    const session: UserSession = {
      isAuthenticated: true,
      userType: 'guest',
      name: 'Guest Viewer',
      email: 'guest@socialsynce.io',
      role: 'viewer',
      lastLoginAt: new Date().toISOString()
    };
    this.saveSession(session);
    return session;
  },

  // Unlock with Admin Passcode (Pgi@1111)
  enterWithAdminPasscode(passcode: string): { success: boolean; session?: UserSession; error?: string } {
    if (passcode.trim() === 'Pgi@1111') {
      const session: UserSession = {
        isAuthenticated: true,
        userType: 'admin',
        name: 'Station Admin',
        email: 'admin@socialsynce.io',
        role: 'admin',
        lastLoginAt: new Date().toISOString()
      };
      this.saveSession(session);
      return { success: true, session };
    }
    return { success: false, error: 'Incorrect passcode. Please check and try again.' };
  },

  // Sign in with Email / Password via Supabase
  async signInWithEmail(email: string, password: string): Promise<{ success: boolean; session?: UserSession; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      // Fallback demo auth if Supabase isn't reachable
      if (email.toLowerCase().includes('admin') || password === 'Pgi@1111') {
        const session: UserSession = {
          isAuthenticated: true,
          userType: 'admin',
          name: 'Station Administrator',
          email,
          role: 'admin',
          lastLoginAt: new Date().toISOString()
        };
        this.saveSession(session);
        return { success: true, session };
      }
      const session: UserSession = {
        isAuthenticated: true,
        userType: 'supabase_user',
        name: email.split('@')[0],
        email,
        role: 'viewer',
        lastLoginAt: new Date().toISOString()
      };
      this.saveSession(session);
      return { success: true, session };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data?.user) {
        const session: UserSession = {
          isAuthenticated: true,
          userType: 'supabase_user',
          email: data.user.email,
          name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
          role: data.user.user_metadata?.role === 'admin' ? 'admin' : 'viewer',
          lastLoginAt: new Date().toISOString()
        };
        this.saveSession(session);
        return { success: true, session };
      }

      return { success: false, error: 'Sign-in failed. Please verify credentials.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error connecting to auth service.' };
    }
  },

  // Sign up with Email / Password via Supabase
  async signUpWithEmail(email: string, password: string): Promise<{ success: boolean; session?: UserSession; error?: string; message?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      const session: UserSession = {
        isAuthenticated: true,
        userType: 'supabase_user',
        name: email.split('@')[0],
        email,
        role: 'viewer',
        lastLoginAt: new Date().toISOString()
      };
      this.saveSession(session);
      return { success: true, session, message: 'Account created! Welcome to Social Synce.' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            role: 'viewer'
          }
        }
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data?.user) {
        const session: UserSession = {
          isAuthenticated: true,
          userType: 'supabase_user',
          email: data.user.email,
          name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
          role: 'viewer',
          lastLoginAt: new Date().toISOString()
        };
        this.saveSession(session);
        return { success: true, session, message: 'Account created successfully!' };
      }

      return { success: false, error: 'Registration could not be completed.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error during registration.' };
    }
  },

  // Sign Out
  async signOut(): Promise<void> {
    this.clearSession();
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Non-blocking
      }
    }
  }
};
