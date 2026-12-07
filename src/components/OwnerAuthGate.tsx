import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import type { OwnerAuthStatus } from '../types/store';

interface OwnerAuthGateProps {
  initialError?: string;
  onAuthenticated: (token: string) => void;
  onExitToStore: () => void;
}

async function readJsonSafely<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export function OwnerAuthGate({ initialError = '', onAuthenticated, onExitToStore }: OwnerAuthGateProps) {
  const [status, setStatus] = useState<OwnerAuthStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [apiUnavailable, setApiUnavailable] = useState(false);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError(initialError);
    setApiUnavailable(false);
    try {
      const res = await fetchWithTimeout('/api/owner/status', { cache: 'no-store' });
      const rawText = await res.text();
      let data: (OwnerAuthStatus & { error?: string }) | null = null;
      try {
        data = rawText ? (JSON.parse(rawText) as OwnerAuthStatus & { error?: string }) : null;
      } catch {
        data = null;
      }
      if (!res.ok || !data || !data.source) {
        setApiUnavailable(true);
        const stripped = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
        const detail = data?.error || stripped;
        setError(
          detail
            ? `AVOR Owner API returned HTTP ${res.status}: ${detail}`
            : `AVOR Owner API returned HTTP ${res.status}. Ensure the latest build is deployed and running.`
        );
        return;
      }
      setStatus(data);
    } catch (err) {
      setApiUnavailable(true);
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Connection timed out reaching AVOR Owner Gate. Click Retry Connection below.');
      } else {
        setError('Unable to reach AVOR owner verification endpoint. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const isSetup = status?.source === 'unclaimed';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apiUnavailable || !status) {
      setError('Owner server endpoint is currently unavailable. Click Retry Connection above.');
      return;
    }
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
      const res = await fetchWithTimeout(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await readJsonSafely<{ token?: string; error?: string }>(res);
      if (!res.ok || !data?.token) {
        if (data?.error) {
          setError(data.error);
        } else if (res.status >= 500 || res.status === 404 || res.status === 405) {
          setError(
            `Owner sign-in endpoint returned HTTP ${res.status}. On Vercel, verify latest deployment includes api/index.ts and OWNER_PASSCODE is set.`
          );
        } else {
          setError(
            'Authentication failed. Ensure your passcode matches your Secret OWNER_PASSCODE.'
          );
        }
        return;
      }
      onAuthenticated(data.token);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Sign-in request timed out waiting for the server. Please try again.');
      } else {
        setError(
          'Could not complete sign-in request to /api/owner/login. Click Retry Connection or reload the page.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F5F0] text-[#252720] flex items-center justify-center p-4 relative overflow-hidden">
      <img
        src="/src/assets/images/hero_poprix_campaign_1796288216808.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5F0]/80 via-[#F7F5F0]/90 to-[#F7F5F0] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-white text-[#252720] border border-[#E6E0D6] p-8 shadow-[0_24px_60px_rgba(37,39,32,0.08)]">
        <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#E6E0D6]">
          <div className="flex items-center py-0.5">
            <img
              src="/assets/aistudio/Avore_f9baab46.png"
              alt="AVOR"
              style={{ filter: 'url(#avor-alpha-knockout)' }}
              className="h-3.5 sm:h-4 w-auto object-contain"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A58B65]">
            <Lock className="w-3.5 h-3.5" />
            <span>Owner Gate</span>
          </span>
        </div>

        {loading ? (
          <p className="text-xs text-[#77736C] py-10 text-center tracking-[0.18em] uppercase">
            Verifying Studio Access...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h1
                className="text-2xl font-medium text-[#252720] mb-1.5"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isSetup ? 'Claim Your Owner Studio' : 'Owner Studio Sign In'}
              </h1>
              <p className="text-xs text-[#77736C] leading-relaxed">
                {isSetup
                  ? 'Create your private Owner Passcode below for first-time access to add products, upload banners, and manage store settings.'
                  : `Enter your Owner Passcode to manage products, banners, gallery images, and store settings (${status?.ownerEmail || 'izhanali3335@gmail.com'}).`}
              </p>
            </div>

            {status?.source === 'env' && (
              <div className="p-3 bg-[#F7F5F0] border border-[#E6E0D6] text-[11px] text-[#252720] leading-relaxed">
                <span className="font-semibold text-[#A58B65] uppercase tracking-wider block mb-0.5">
                  Secret Passcode Active
                </span>
                Sign in with the <code className="font-mono bg-white px-1 py-0.5 border border-[#E6E0D6]">OWNER_PASSCODE</code> configured in your server Secrets / Environment Variables.
              </div>
            )}

            {status?.storageMode === 'ephemeral' && status?.source !== 'env' && (
              <div className="p-3 bg-[#F7F5F0] border border-[#E6E0D6] text-[11px] text-[#252720] leading-relaxed">
                <span className="font-semibold text-[#A58B65] uppercase tracking-wider block mb-0.5">
                  Vercel Serverless Note
                </span>
                Set <code className="font-mono bg-white px-1 py-0.5 border border-[#E6E0D6]">OWNER_PASSCODE</code> and <code className="font-mono bg-white px-1 py-0.5 border border-[#E6E0D6]">OWNER_SESSION_SECRET</code> in Vercel Environment Variables so sign-in persists across serverless restarts.
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 space-y-2">
                <p>{error}</p>
                {apiUnavailable && (
                  <button
                    type="button"
                    onClick={() => void loadStatus()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-300 text-[11px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry Connection</span>
                  </button>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="owner-passcode"
                className="block text-xs font-semibold text-[#252720] mb-1.5"
              >
                {isSetup ? 'Choose Owner Passcode (min 6 characters)' : 'Owner Passcode'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#77736C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="owner-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  autoFocus
                  required
                  disabled={apiUnavailable}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 text-sm border border-[#E6E0D6] bg-white text-[#252720] focus:outline-none focus:border-[#252720] disabled:bg-[#F7F5F0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77736C] hover:text-[#252720] cursor-pointer"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="owner-passcode-confirm"
                  className="block text-xs font-semibold text-[#252720] mb-1.5"
                >
                  Confirm Owner Passcode
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-[#77736C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="owner-passcode-confirm"
                    type={showPasscode ? 'text' : 'password'}
                    required
                    disabled={apiUnavailable}
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E6E0D6] bg-white text-[#252720] focus:outline-none focus:border-[#252720] disabled:bg-[#F7F5F0]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || apiUnavailable}
              className="w-full py-3 bg-[#252720] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#A58B65] disabled:bg-[#E6E0D6] disabled:text-[#77736C] transition-colors cursor-pointer"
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
              className="w-full py-2.5 border border-[#E6E0D6] text-xs font-semibold text-[#77736C] hover:text-[#252720] hover:border-[#252720] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
