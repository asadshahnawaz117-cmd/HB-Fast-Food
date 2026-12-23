import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallAppButtonProps {
  variant?: 'header' | 'full';
  className?: string;
}

export function InstallAppButton({
  variant = 'header',
  className = '',
}: InstallAppButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  // Hide automatically when already running as an installed standalone app
  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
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
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install HB Fast Food & Ice Bar App"
          title="Install App"
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#1D9E5C]/70 bg-[#0F2A1D] px-2.5 xl:px-3 text-xs font-extrabold text-[#86EFAC] hover:bg-[#1D9E5C] hover:text-white hover:scale-105 transition-all shrink-0 cursor-pointer ${className}`}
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
            aria-label="Install HB Fast Food & Ice Bar"
            onClick={() => setShowGuide(false)}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-holo-in relative w-full max-w-sm rounded-3xl border border-[#FFC107]/45 bg-[#16100A] p-6 text-[#FAF5EE] shadow-2xl"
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
                  <p className="text-xs text-[#C7B7A5]">Home screen app shortcut</p>
                </div>
              </div>

              {isIOS ? (
                <div className="space-y-2.5 text-sm text-[#E8D9C5] leading-relaxed">
                  <p className="flex items-start gap-2">
                    <Share className="h-4 w-4 shrink-0 mt-0.5 text-[#FFC107]" />
                    <span>
                      1. Safari mein neeche <strong>Share</strong> button par tap karein.
                    </span>
                  </p>
                  <p>
                    2. Neeche scroll kar ke <strong>Add to Home Screen</strong> choose karein aur <strong>Add</strong> dabayein.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 text-sm text-[#E8D9C5] leading-relaxed">
                  <p>
                    1. Is app ko <strong>Chrome / Edge</strong> mein direct open karein (iframe se bahar).
                  </p>
                  <p>
                    2. Browser address bar ke right side par <strong>Install</strong> icon par click karein, ya <strong>⋮ Menu → Install app</strong> dabayein.
                  </p>
                </div>
              )}

              <div className="mt-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FFC107] py-2.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Link Copied!' : 'Copy App Link'}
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
