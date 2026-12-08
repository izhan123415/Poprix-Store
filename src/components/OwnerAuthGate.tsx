import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import gsap from 'gsap';
import type { OwnerAuthStatus } from '../types/store';
import { prefersReducedMotion } from '../utils/gsapAnimations';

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
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const id = window.setInterval(() => {
      setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockoutSeconds]);

  useEffect(() => {
    if (!cardRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 22, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }, cardRef);
    return () => ctx.revert();
  }, []);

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
  }, [initialError]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const isSetup = status?.source === 'unclaimed';

  const strengthChecks = useMemo(() => {
    const trimmed = passcode.trim();
    const hasLength = trimmed.length >= 10;
    const hasUpper = /[A-Z]/.test(trimmed);
    const hasLower = /[a-z]/.test(trimmed);
    const hasDigit = /\d/.test(trimmed);
    const hasSymbol = /[^A-Za-z0-9]/.test(trimmed);
    const categoryCount = [hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length;
    return {
      hasLength,
      categoryCount,
      hasMix: categoryCount >= 3,
      strong: hasLength && categoryCount >= 3,
    };
  }, [passcode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apiUnavailable || !status) {
      setError('Owner server endpoint is currently unavailable. Click Retry Connection above.');
      return;
    }
    if (lockoutSeconds > 0) {
      setError(`Security lockout active. Please wait ${lockoutSeconds} seconds before retrying.`);
      return;
    }
    setError('');

    if (isSetup) {
      if (!strengthChecks.strong) {
        setError(
          'Use at least 10 characters combining 3 of: uppercase letters, lowercase letters, numbers, and symbols.'
        );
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
      const data = await readJsonSafely<{ token?: string; error?: string; retryAfterSeconds?: number }>(res);
      if (!res.ok || !data?.token) {
        if (res.status === 429 && data?.retryAfterSeconds) {
          setLockoutSeconds(data.retryAfterSeconds);
        }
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
    <div className="min-h-[calc(100vh-4rem)] bg-white text-black flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <img
        src="/src/assets/images/hero_poprix_campaign_1796288216808.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-white/85 via-white/75 to-[#104934]/15 pointer-events-none" />

      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-md bg-white/78 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/70 text-black p-8 sm:p-10 shadow-[0_36px_90px_-14px_rgba(0,0,0,0.18)]"
      >
        <div className="flex items-center justify-between pb-5 mb-6 shadow-[0_1px_0_rgba(0,0,0,0.06)]">
          <div className="flex items-center py-0.5">
            <img
              src="/assets/aistudio/Avore_f9baab46.png"
              alt="AVOR"
              style={{ filter: 'url(#avor-alpha-knockout)' }}
              className="h-3.5 sm:h-4 w-auto object-contain"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#104934]">
            <Lock className="w-3.5 h-3.5" />
            <span>Owner Gate</span>
          </span>
        </div>

        {loading ? (
          <p className="text-xs text-black/60 py-10 text-center tracking-[0.18em] uppercase">
            Verifying Studio Access...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h1
                className="text-2xl font-medium text-black mb-1.5"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isSetup ? 'Claim Your Owner Studio' : 'Owner Studio Sign In'}
              </h1>
              <p className="text-xs text-black/65 leading-relaxed">
                {isSetup
                  ? 'Create a hardened Owner Passcode below to unlock products, size charts, banners, and store orders.'
                  : `Protected studio access for ${status?.ownerEmail || 'izhanali3335@gmail.com'}. Brute-force protection and session revocation active.`}
              </p>
            </div>

            {status?.source === 'env' && (
              <div className="p-3.5 bg-[#104934]/[0.08] text-[11px] text-black leading-relaxed">
                <span className="font-semibold text-[#104934] uppercase tracking-wider block mb-0.5">
                  Secret Passcode Active
                </span>
                Sign in with the <code className="font-mono bg-white/90 px-1.5 py-0.5">OWNER_PASSCODE</code> set in your server Secrets.
              </div>
            )}

            {status?.storageMode === 'ephemeral' && status?.source !== 'env' && (
              <div className="p-3.5 bg-[#104934]/[0.08] text-[11px] text-black leading-relaxed">
                <span className="font-semibold text-[#104934] uppercase tracking-wider block mb-0.5">
                  Production Environment Note
                </span>
                Configure <code className="font-mono bg-white/90 px-1.5 py-0.5">OWNER_PASSCODE</code> and{' '}
                <code className="font-mono bg-white/90 px-1.5 py-0.5">OWNER_SESSION_SECRET</code> so access persists across serverless instances.
              </div>
            )}

            {error && (
              <div className="p-3.5 bg-red-50/90 text-xs text-red-700 space-y-2">
                <p>{error}</p>
                {lockoutSeconds > 0 && (
                  <p className="font-mono text-[11px] text-red-800">
                    Retry unlocks in {Math.floor(lockoutSeconds / 60)}m {lockoutSeconds % 60}s
                  </p>
                )}
                {apiUnavailable && (
                  <button
                    type="button"
                    onClick={() => void loadStatus()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-[11px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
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
                className="block text-xs font-semibold text-black mb-1.5"
              >
                {isSetup ? 'Create Strong Passcode (min 10 chars)' : 'Owner Passcode'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-black/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="owner-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  autoFocus
                  required
                  disabled={apiUnavailable || lockoutSeconds > 0}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-3.5 text-sm bg-black/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/55 hover:text-black cursor-pointer"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {isSetup && (
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                  <div
                    className={`flex items-center gap-1.5 ${
                      strengthChecks.hasLength ? 'text-[#104934] font-semibold' : 'text-black/55'
                    }`}
                  >
                    <Check className="w-3 h-3 shrink-0" />
                    <span>10+ characters</span>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 ${
                      strengthChecks.hasMix ? 'text-[#104934] font-semibold' : 'text-black/55'
                    }`}
                  >
                    <Check className="w-3 h-3 shrink-0" />
                    <span>3+ types (Aa, 1, !@#)</span>
                  </div>
                </div>
              )}
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="owner-passcode-confirm"
                  className="block text-xs font-semibold text-black mb-1.5"
                >
                  Confirm Owner Passcode
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-black/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="owner-passcode-confirm"
                    type={showPasscode ? 'text' : 'password'}
                    required
                    disabled={apiUnavailable}
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3 py-3.5 text-sm bg-black/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || apiUnavailable || lockoutSeconds > 0}
              className="w-full py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#104934] disabled:bg-black/25 disabled:text-white/75 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Verifying...'
                : lockoutSeconds > 0
                ? `Locked (${lockoutSeconds}s)`
                : isSetup
                ? 'Set Passcode & Open Studio'
                : 'Unlock Owner Studio'}
            </button>

            <button
              type="button"
              onClick={onExitToStore}
              className="w-full py-3.5 bg-black/[0.04] text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
