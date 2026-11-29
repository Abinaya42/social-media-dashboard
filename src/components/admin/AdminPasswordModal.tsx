import React, { useState } from 'react';
import { Lock, KeyRound, ShieldAlert, ArrowRight, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export const AdminPasswordModal: React.FC<Props> = ({ isOpen, onSuccess, onClose }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Pgi@1111') {
      setError(false);
      setPassword('');
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div
        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl relative transition-all"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow)'
        }}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center border shadow-xs"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)'
            }}
          >
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3
              className="text-lg font-extrabold uppercase tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Admin Access Protected
            </h3>
            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Enter authorized administrator credentials to proceed
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-xs uppercase font-bold tracking-wider mb-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              Admin Passcode
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
              <input
                type="password"
                required
                autoFocus
                placeholder="Enter password..."
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-semibold transition-all focus:outline-none ${
                  error
                    ? 'border-rose-500 text-rose-500 focus:border-rose-500'
                    : 'focus:border-[var(--accent-primary)]'
                }`}
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: error ? undefined : 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
            {error && (
              <p className="mt-2 text-xs text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5 animate-in fade-in">
                <ShieldAlert className="w-4 h-4" />
                <span>Incorrect password. Please verify credentials and retry.</span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-xs sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary text-xs sm:text-sm"
            >
              <span>Unlock Admin Panel</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
