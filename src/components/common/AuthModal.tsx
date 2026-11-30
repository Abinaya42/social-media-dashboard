import React, { useState } from 'react';
import { authService, UserSession } from '../../services/authService';
import {
  X,
  User,
  KeyRound,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Zap
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: UserSession) => void;
  defaultMode?: 'signin' | 'admin' | 'guest';
}

export const AuthModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultMode = 'signin'
}) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'admin' | 'guest'>(defaultMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGuestEntry = () => {
    setLoading(true);
    try {
      const session = authService.enterAsGuest();
      setSuccessNotice('Entering dashboard as Guest Viewer...');
      setTimeout(() => {
        setLoading(false);
        onSuccess(session);
        onClose();
      }, 300);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Guest entry failed. Please try again.');
      setLoading(false);
    }
  };

  const handleAdminPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    const result = authService.enterWithAdminPasscode(adminPasscode);
    if (result.success && result.session) {
      setSuccessNotice('Admin passcode verified! Unlocking admin access...');
      setTimeout(() => {
        setLoading(false);
        onSuccess(result.session!);
        onClose();
      }, 300);
    } else {
      setLoading(false);
      setErrorMessage(result.error || 'Incorrect passcode. Try again or enter as Guest.');
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessNotice(null);
    setLoading(true);

    if (mode === 'signup') {
      const res = await authService.signUpWithEmail(email, password);
      setLoading(false);
      if (res.success && res.session) {
        setSuccessNotice(res.message || 'Account created successfully!');
        setTimeout(() => {
          onSuccess(res.session!);
          onClose();
        }, 500);
      } else {
        setErrorMessage(res.error || 'Could not complete registration.');
      }
    } else {
      const res = await authService.signInWithEmail(email, password);
      setLoading(false);
      if (res.success && res.session) {
        setSuccessNotice('Welcome back! Loading your accounts...');
        setTimeout(() => {
          onSuccess(res.session!);
          onClose();
        }, 400);
      } else {
        setErrorMessage(res.error || 'Invalid credentials. You can also enter instantly as Guest.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-[#D7E2D7] bg-white p-6 shadow-2xl relative transition-all">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#E3ECE3]">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              Enter Your Account
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Access your live Social Synce dashboard and fleet metrics.
            </p>
          </div>
        </div>

        {/* Auth Mode Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100/90 rounded-xl mb-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-lg transition-all ${
              mode === 'signin' || mode === 'signup'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('admin');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-lg transition-all ${
              mode === 'admin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Passcode
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('guest');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-lg transition-all ${
              mode === 'guest'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Guest Demo
          </button>
        </div>

        {/* Error / Success Notifications */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold">Access Alert: </span>
              {errorMessage}
            </div>
          </div>
        )}

        {successNotice && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span className="font-bold">{successNotice}</span>
          </div>
        )}

        {/* Mode 1 & 2: Email Sign In / Sign Up */}
        {(mode === 'signin' || mode === 'signup') && (
          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            <div>
              <label className="block text-[11px] uppercase font-bold tracking-wider mb-1 text-slate-600">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] uppercase font-bold tracking-wider text-slate-600">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700"
                  >
                    Need an account?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{mode === 'signup' ? 'Create Account & Enter' : 'Sign In & Enter Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {mode === 'signup' && (
              <p className="text-center text-xs text-slate-500 pt-1">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="font-bold text-emerald-600 hover:underline"
                >
                  Sign in here
                </button>
              </p>
            )}
          </form>
        )}

        {/* Mode 3: Admin Station Passcode */}
        {mode === 'admin' && (
          <form onSubmit={handleAdminPasscode} className="space-y-3.5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 mb-2">
              <span className="font-bold text-slate-800">Operator Shortcut:</span> Enter the station passcode (default: <code className="font-mono text-emerald-700 font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">Pgi@1111</code>) to unlock full administrative features.
            </div>

            <div>
              <label className="block text-[11px] uppercase font-bold tracking-wider mb-1 text-slate-600">
                Admin Passcode
              </label>
              <div className="relative font-mono">
                <KeyRound className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="password"
                  required
                  autoFocus
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Unlock Admin Station</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Mode 4: Instant 1-Click Guest / Demo */}
        {mode === 'guest' && (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
              <div className="h-10 w-10 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-extrabold text-emerald-950 mb-1">
                Instant Demo Access
              </h4>
              <p className="text-xs text-emerald-800/80 leading-relaxed">
                Explore the complete live social dashboard with all connected accounts, real-time metrics, and live charts without entering a password.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGuestEntry}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Enter Dashboard Instantly as Guest</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Direct Switch to Instant Guest */}
        {mode !== 'guest' && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Just browsing?</span>
            <button
              type="button"
              onClick={handleGuestEntry}
              className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1"
            >
              <span>Instant Guest Entry</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
