import React, { useState } from 'react';
import { KeyRound, ShieldAlert, ArrowRight, X } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-100 font-mono-nums">
      <div className="w-full max-w-sm rounded border border-[#D7E2D7] bg-white p-5 shadow-xl relative transition-all">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-4 pb-2 border-b border-[#E3ECE3]">
          <div className="h-7 w-7 rounded border border-[#15803D] bg-[#F0FDF4] flex items-center justify-center text-[#15803D] font-bold text-xs">
            SEC
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              STATION ADMIN PASSCODE REQUIRED
            </h3>
            <p className="text-[10px] text-slate-500 font-sans">
              Enter operator credentials to unlock registry controls.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 font-sans">
          <div>
            <label className="block text-[10px] font-mono-nums uppercase font-bold tracking-wider mb-1 text-slate-700">
              OPERATOR PASSCODE:
            </label>
            <div className="relative font-mono-nums">
              <KeyRound className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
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
                className={`w-full pl-8 pr-2.5 py-1.5 rounded border text-xs font-bold transition-all focus:outline-none ${
                  error
                    ? 'border-[#FCA5A5] text-[#DC2626] bg-[#FEF2F2]'
                    : 'border-[#D7E2D7] text-slate-900 focus:border-[#15803D] bg-white'
                }`}
              />
            </div>
            {error && (
              <p className="mt-1.5 text-[10px] font-mono-nums text-[#DC2626] font-bold flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 text-[#DC2626]" />
                <span>INCORRECT PASSCODE. RETRY.</span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1 font-mono-nums">
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile-neutral text-xs"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="btn-tactile-green text-xs"
            >
              <span>UNLOCK STATION</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
