import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import type { PageRoute } from '../types';
import { ASSETS } from '../data/storeData';

interface BackendPasswordGateProps {
  onUnlocked: (token: string) => void;
  onNavigate: (page: PageRoute) => void;
}

export function BackendPasswordGate({ onUnlocked, onNavigate }: BackendPasswordGateProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState<boolean>(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/backend/status', { cache: 'no-store' });
        if (!res.ok) {
          throw new Error('status_failed');
        }
        const data = (await res.json()) as { configured?: boolean };
        if (active) {
          setConfigured(Boolean(data.configured));
        }
      } catch {
        if (active) {
          setConfigured(true);
          setError('Server se rabta nahi ho saka. Dobara refresh karein.');
        }
      } finally {
        if (active) setStatusLoading(false);
      }
    };
    void checkStatus();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Password likhna zaroori hai.');
      return;
    }

    if (!configured) {
      if (password.trim().length < 6) {
        setError('Password kam az kam 6 characters ka hona chahiye.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Dono passwords same nahi hain.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await fetch('/api/backend/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({ password }),
        });
        const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
        if (!res.ok || !data.ok || !data.token) {
          setError(data.error || 'Password set nahi ho saka.');
          setConfigured(res.status === 409);
          return;
        }
        setPassword('');
        setConfirmPassword('');
        onUnlocked(data.token);
      } catch {
        setError('Server connection error. Dobara try karein.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/backend/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
        needsSetup?: boolean;
      };
      if (data.needsSetup) {
        setConfigured(false);
        setError(data.error || 'Pehle backend password set karein.');
        return;
      }
      if (!res.ok || !data.ok || !data.token) {
        setError(data.error || 'Ghalat password! Dobara sahi password likhein.');
        setPassword('');
        return;
      }
      setPassword('');
      onUnlocked(data.token);
    } catch {
      setError('Server connection error. Dobara try karein.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#0C0805] text-[#FAF5EE] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-[#FFC107]/15 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-[#FFC107]/30 bg-[#140E09] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4">
            <img
              src={ASSETS.hbLogoGif}
              alt="HB Fast Food & Ice Bar"
              className="h-16 w-16 rounded-full border-2 border-[#FFC107]/70 object-cover shadow-lg"
            />
            <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#FFC107] text-[#1A120A] shadow">
              {configured ? <Lock className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
            </span>
          </div>

          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#FFC107]">
            HB Fast Food &amp; Ice Bar
          </p>
          <h1 className="mt-1 font-display italic text-3xl font-extrabold text-white">
            {configured ? 'Backend Locked' : 'Set Backend Password'}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#D6C7B6] leading-relaxed">
            {statusLoading
              ? 'Security check ho raha hai...'
              : configured
                ? 'Backend kholne ke liye sirf password likhein. Har baar aane par password poocha jayega.'
                : 'Pehli dafa apna backend password set karein. Is ke baad har baar yehi password poocha jayega.'}
          </p>
        </div>

        {statusLoading ? (
          <div className="mt-7 flex items-center justify-center py-6">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#FFC107] border-t-transparent" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" autoComplete="off">
            <label className="block">
              <span className="text-xs font-bold text-[#E8D9C6]">
                {configured ? 'Password' : 'New Password'}
              </span>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none h-4 w-4 text-[#FFC107]/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  autoFocus
                  autoComplete="off"
                  name="hb-backend-passcode"
                  placeholder="Enter password..."
                  className="h-12 w-full rounded-2xl border border-[#FFC107]/35 bg-[#0C0805] pl-10 pr-11 text-sm font-semibold text-white placeholder-[#7B6B5A] focus:border-[#FFC107] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#BFA992] hover:text-[#FFC107] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {!configured && (
              <label className="block">
                <span className="text-xs font-bold text-[#E8D9C6]">Confirm Password</span>
                <div className="relative mt-1.5">
                  <ShieldCheck className="pointer-events-none h-4 w-4 text-[#FFC107]/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="off"
                    name="hb-backend-passcode-confirm"
                    placeholder="Dobara password likhein..."
                    className="h-12 w-full rounded-2xl border border-[#FFC107]/35 bg-[#0C0805] pl-10 pr-4 text-sm font-semibold text-white placeholder-[#7B6B5A] focus:border-[#FFC107] focus:outline-none"
                  />
                </div>
              </label>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/15 px-3.5 py-2.5 text-xs font-bold text-[#FCA5A5]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#FFC107] text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              {submitting
                ? 'Checking...'
                : configured
                  ? 'Unlock Backend'
                  : 'Save Password & Unlock'}
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C7B7A5] hover:text-[#FFC107] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Wapis Home Page
          </button>
        </div>
      </div>
    </div>
  );
}
