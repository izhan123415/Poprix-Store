import { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import type { OwnerAuthStatus } from '../types/store';

interface OwnerAuthGateProps {
  onAuthenticated: (token: string) => void;
  onExitToStore: () => void;
}

export function OwnerAuthGate({ onAuthenticated, onExitToStore }: OwnerAuthGateProps) {
  const [status, setStatus] = useState<OwnerAuthStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/owner/status')
      .then((res) => res.json())
      .then((data: OwnerAuthStatus) => {
        if (active) setStatus(data);
      })
      .catch(() => {
        if (active) setError('Unable to reach POPRIX owner verification endpoint.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isSetup = status?.source === 'unclaimed';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSetup) {
      if (passcode.trim().length < 6) {
        setError('Please choose an Owner Passcode of at least 6 characters.');
        return;
      }
      if (passcode.trim() !== confirmPasscode.trim()) {
        setError('Passcodes do not match.');
        return;
      }
    } else if (!passcode.trim()) {
      setError('Please enter your Owner Passcode.');
      return;
    }

    try {
      setSubmitting(true);
      const endpoint = isSetup ? '/api/owner/setup' : '/api/owner/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      onAuthenticated(data.token);
    } catch {
      setError('Network error while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0E0E0E] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <img
        src="/src/assets/images/hero_poprix_campaign_1796288216808.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/70 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-white text-[#111111] border border-[#E5E5E3] p-8 shadow-2xl">
        <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#E5E5E3]">
          <div className="h-8 w-32 overflow-hidden">
            <img
              src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
              alt="POPRIX"
              className="w-full h-full object-contain scale-[1.28] origin-center"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#104934]">
            <Lock className="w-3.5 h-3.5" />
            <span>Owner Gate</span>
          </span>
        </div>

        {loading ? (
          <p className="text-xs text-[#6B6B66] py-8 text-center tracking-wider uppercase">
            Verifying Studio Access...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h1
                className="text-xl font-semibold text-[#111111] mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isSetup ? 'Claim Your Owner Studio' : 'Owner Studio Sign In'}
              </h1>
              <p className="text-xs text-[#6B6B66] leading-relaxed">
                {isSetup
                  ? 'Set your private Owner Passcode for first-time access. For production hosting, you can also configure OWNER_PASSCODE in Environment Secrets.'
                  : `Enter your Owner Passcode to manage products, banners, dropshippers, and email settings (${status?.ownerEmail || 'izhanali3335@gmail.com'}).`}
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="owner-passcode"
                className="block text-xs font-semibold text-[#111111] mb-1.5"
              >
                {isSetup ? 'Choose Owner Passcode (min 6 characters)' : 'Owner Passcode'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#777773] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="owner-passcode"
                  type="password"
                  autoFocus
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#D5D5D0] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="owner-passcode-confirm"
                  className="block text-xs font-semibold text-[#111111] mb-1.5"
                >
                  Confirm Owner Passcode
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-[#777773] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="owner-passcode-confirm"
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#D5D5D0] focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#104934] disabled:bg-neutral-300 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Verifying...'
                : isSetup
                ? 'Set Passcode & Open Studio'
                : 'Unlock Owner Studio'}
            </button>

            <button
              type="button"
              onClick={onExitToStore}
              className="w-full py-2.5 border border-[#D5D5D0] text-xs font-semibold text-[#555552] hover:text-[#111111] hover:border-[#111111] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Storefront</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
