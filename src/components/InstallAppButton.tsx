import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Laptop,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallAppButtonProps {
  variant?: 'header' | 'compact' | 'full';
  className?: string;
}

export function InstallAppButton({
  variant = 'header',
  className = '',
}: InstallAppButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInIframe, installUrl, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  // Hide automatically when already running as an installed standalone app
  if (isInstalled) return null;

  const handleClick = async () => {
    // Trigger browser's real OS install dialog synchronously inside user click
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(installUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  return (
    <>
      {variant === 'full' ? (
        <button
          type="button"
          onClick={handleClick}
          className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#FFC107] bg-[#FFC107]/15 px-4 py-2.5 text-xs font-extrabold text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A] transition-all cursor-pointer ${className}`}
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Install App</span>
        </button>
      ) : variant === 'compact' ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install HB Fast Food & Ice Bar App"
          className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-[#1D9E5C]/80 bg-[#0F2A1D] px-3 text-[11px] font-extrabold text-[#86EFAC] hover:bg-[#1D9E5C] hover:text-white active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span>Install</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install HB Fast Food & Ice Bar App"
          title="Install App on Phone or Computer"
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#1D9E5C]/80 bg-[#0F2A1D] px-2.5 xl:px-3 text-xs font-extrabold text-[#86EFAC] hover:bg-[#1D9E5C] hover:text-white hover:scale-105 transition-all shrink-0 cursor-pointer ${className}`}
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden xl:inline">Install</span>
        </button>
      )}

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install HB Fast Food & Ice Bar"
            onClick={() => setShowGuide(false)}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-holo-in relative w-full max-w-sm rounded-3xl border border-[#FFC107]/50 bg-[#16100A] p-6 text-[#FAF5EE] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[#C7B7A5] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-[#FFC107]/60 bg-black">
                  <img
                    src="/pwa-192x192.png"
                    alt="HB Fast Food App Icon"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#FFC107] leading-tight">
                    Install HB Fast Food
                  </h3>
                  <p className="text-xs text-[#C7B7A5]">Computer &amp; Mobile App</p>
                </div>
              </div>

              {isInIframe && (
                <div className="mb-4 rounded-2xl border border-[#1D9E5C]/50 bg-[#0F2A1D] p-3.5 text-xs text-[#DCFCE7] leading-relaxed">
                  <p className="font-bold text-[#86EFAC] mb-1">
                    Direct Install ke liye nayi window kholein:
                  </p>
                  <p className="text-[#D1FAE5]/90">
                    Preview box ke andar browser install popup block karta hai. Neeche{' '}
                    <strong>Open &amp; Install</strong> dabate hi Chrome / Phone mein real Install button chalega.
                  </p>
                  <a
                    href={installUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] py-2.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open &amp; Install App
                  </a>
                </div>
              )}

              {isIOS ? (
                <div className="space-y-2.5 text-sm text-[#E8D9C5] leading-relaxed">
                  <p className="flex items-start gap-2">
                    <Share className="h-4 w-4 shrink-0 mt-0.5 text-[#FFC107]" />
                    <span>
                      1. Safari mein neeche <strong>Share</strong> button par tap karein.
                    </span>
                  </p>
                  <p>
                    2. <strong>Add to Home Screen</strong> choose kar ke <strong>Add</strong> dabayein.
                  </p>
                </div>
              ) : isAndroid ? (
                <div className="space-y-2.5 text-sm text-[#E8D9C5] leading-relaxed">
                  <p className="flex items-start gap-2">
                    <Smartphone className="h-4 w-4 shrink-0 mt-0.5 text-[#FFC107]" />
                    <span>
                      1. Chrome mein upar <strong>⋮ Menu</strong> par tap karein.
                    </span>
                  </p>
                  <p>
                    2. <strong>Install app</strong> ya <strong>Add to Home screen</strong> dabayein.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 text-sm text-[#E8D9C5] leading-relaxed">
                  <p className="flex items-start gap-2">
                    <Laptop className="h-4 w-4 shrink-0 mt-0.5 text-[#FFC107]" />
                    <span>
                      <strong>Computer:</strong> Chrome/Edge address bar ke right side par{' '}
                      <strong>Install (⊕)</strong> icon dabayein.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Smartphone className="h-4 w-4 shrink-0 mt-0.5 text-[#FFC107]" />
                    <span>
                      <strong>Phone:</strong> Link copy kar ke Chrome (Android) ya Safari (iPhone) mein kholein aur{' '}
                      <strong>Install / Add to Home Screen</strong> dabayein.
                    </span>
                  </p>
                </div>
              )}

              <div className="mt-5 flex items-center gap-2">
                {!isInIframe && (
                  <a
                    href={installUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FFC107] py-2.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open App
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
                    isInIframe
                      ? 'border border-[#FFC107]/60 bg-transparent text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A]'
                      : 'border border-white/20 text-[#FAF5EE] hover:border-[#FFC107] hover:text-[#FFC107]'
                  }`}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="rounded-full border border-white/20 px-4 py-2.5 text-xs font-bold text-[#FAF5EE] hover:border-[#FFC107] hover:text-[#FFC107] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
