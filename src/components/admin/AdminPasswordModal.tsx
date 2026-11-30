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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl relative transition-all">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-lg flex items-center justify-center border border-emerald-300 bg-emerald-50 text-emerald-700 shadow-xs">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold uppercase tracking-tight text-slate-900">
              Admin Access Protected
            </h3>
            <p className="text-xs font-medium text-slate-500">
              Enter authorized administrator passcode to continue.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase font-bold tracking-wider mb-1.5 text-slate-700">
              Admin Passcode
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="password"
                required
                autoFocus
                placeholder="Enter passcode..."
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                className={`w-full pl-9 pr-3 py-2 rounded-lg border text-sm font-semibold transition-all focus:outline-none ${
                  error
                    ? 'border-rose-400 text-rose-700 focus:border-rose-500 bg-rose-50/50'
                    : 'border-slate-300 text-slate-900 focus:border-emerald-600 bg-white'
                }`}
              />
            </div>
            {error && (
              <p className="mt-2 text-xs text-rose-700 font-bold flex items-center gap-1.5 animate-in fade-in">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Incorrect password. Please verify credentials and retry.</span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-green text-xs"
            >
              <span>Unlock Admin Panel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
