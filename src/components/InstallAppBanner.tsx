import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

/**
 * Floating 1-tap install banner shown outside iframes when the browser
 * makes the app natively installable OR when opened via `?install=1`.
 */
export function InstallAppBanner() {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInIframe, wantsInstall, install } =
    usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed || isInIframe) return null;

  const shouldShow = isInstallable || wantsInstall;
  if (!shouldShow) return null;

  const handleInstall = async () => {
    if (isInstallable) {
      await install();
    }
  };

  return (
    <div
      role="region"
      aria-label="Install HB Fast Food & Ice Bar App"
      className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 rounded-2xl border border-[#FFC107]/60 bg-[#120C07]/95 p-3.5 text-[#FAF5EE] shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-md animate-page-enter"
    >
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#FFC107]/60 bg-black">
          <img
            src="/pwa-192x192.png"
            alt="HB Fast Food App Icon"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-[#FFC107] truncate">
            HB Fast Food &amp; Ice Bar
          </p>
          <p className="text-[11px] text-[#D6C7B6] leading-snug">
            {isInstallable
              ? '1 click mein apne phone ya computer par install karein.'
              : isIOS
                ? 'Safari Share → Add to Home Screen dabayein.'
                : isAndroid
                  ? 'Chrome ⋮ Menu → Install app dabayein.'
                  : 'Address bar ke Install (⊕) icon par click karein.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install banner"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#C7B7A5] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {isInstallable ? (
        <button
          type="button"
          onClick={handleInstall}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] py-2 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Install Now
        </button>
      ) : isIOS ? (
        <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-full border border-[#FFC107]/30 bg-[#1C140D] py-1.5 text-[11px] font-bold text-[#FFC107]">
          <Share className="h-3.5 w-3.5" />
          <span>Share → Add to Home Screen</span>
        </div>
      ) : null}
    </div>
  );
}
