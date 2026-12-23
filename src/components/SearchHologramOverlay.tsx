import { createPortal } from 'react-dom';
import { ASSETS } from '../data/storeData';

export type HologramMode = 'greeting' | 'searching';

interface SearchHologramOverlayProps {
  mode: HologramMode | null;
  query: string;
  onDismiss: () => void;
}

export function SearchHologramOverlay({
  mode,
  query,
  onDismiss,
}: SearchHologramOverlayProps) {
  if (!mode || typeof document === 'undefined') return null;

  if (mode === 'greeting') {
    return createPortal(
      <div
        role="dialog"
        aria-label="Voice assistant greeting"
        onClick={onDismiss}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md px-4 cursor-pointer"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-holo-in relative flex w-full max-w-[360px] flex-col items-center overflow-hidden rounded-3xl border border-cyan-300/35 bg-gradient-to-b from-[#061826]/95 via-[#071522]/96 to-[#040C14]/98 px-8 pt-10 pb-8 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_55px_rgba(56,189,248,0.18)]"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 h-44 w-44 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(255,193,7,0.14) 45%, rgba(6,24,38,0) 72%)',
            }}
          />

          {/* Floating HB animated logo */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="animate-holo-float relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#FFC107]/85 bg-black shadow-[0_0_32px_rgba(56,189,248,0.45),0_0_20px_rgba(255,193,7,0.35)] overflow-hidden">
              <img
                src={ASSETS.hbLogoGif}
                alt="HB Fast Food & Ice Bar"
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.26em] text-cyan-200/90">
              HB Fast Food &amp; Ice Bar
            </p>

            {/* Holographic Pedestal Light Cone + Concentric Rings */}
            <div className="relative -mt-1 flex h-16 w-48 items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 h-16 w-28"
                style={{
                  clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
                  background:
                    'linear-gradient(180deg, rgba(56,189,248,0.42) 0%, rgba(56,189,248,0.06) 100%)',
                }}
              />
              <div className="h-10 w-44 rounded-[100%] border border-cyan-300/60 shadow-[0_0_24px_rgba(56,189,248,0.45),inset_0_0_16px_rgba(56,189,248,0.28)]" />
              <div className="absolute h-6 w-28 rounded-[100%] border border-cyan-200/75" />
            </div>
          </div>

          {/* Minimal animated voice wave indicator (spoken Urdu only — no written sentence) */}
          <div className="mt-1 flex items-center gap-1.5 rounded-full border border-cyan-300/35 bg-[#092033]/85 px-6 py-2.5 shadow-inner">
            {[0, 120, 240, 140, 60, 200, 90].map((delay, i) => (
              <span
                key={i}
                style={{ animationDelay: `${delay}ms` }}
                className="holo-wave-bar h-5 w-1 rounded-full bg-gradient-to-t from-cyan-400 via-[#FFC107] to-cyan-200"
              />
            ))}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // Full-screen 3D Holographic Rotating Orbital Globe Searching Animation
  return createPortal(
    <div
      role="dialog"
      aria-label={`Searching for ${query}`}
      onClick={onDismiss}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020B13]/92 backdrop-blur-lg px-4 cursor-pointer overflow-hidden"
    >
      {/* Ambient deep cyan + gold spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(14,165,233,0.24) 0%, rgba(255,193,7,0.08) 28%, rgba(2,11,19,0.92) 68%)',
        }}
      />

      {/* Top glowing portal orb (like video 00:09) */}
      <div className="relative z-10 mb-5 flex flex-col items-center">
        <div className="h-3 w-36 rounded-full border border-cyan-200/70 bg-cyan-400/20 shadow-[0_0_24px_rgba(56,189,248,0.65)]" />
        <div className="-mt-2.5 h-3 w-3 rounded-full bg-cyan-200 shadow-[0_0_18px_rgba(125,211,252,1)]" />
      </div>

      {/* 3D Rotating Holographic Wireframe Sphere */}
      <div className="animate-holo-in relative z-10 flex h-60 w-60 sm:h-80 sm:w-80 items-center justify-center">
        {/* Outer rotating halo arcs */}
        <svg
          viewBox="0 0 320 320"
          className="animate-holo-spin pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_0_16px_rgba(56,189,248,0.55)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="hbHoloGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#FFC107" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <circle cx="160" cy="160" r="142" fill="none" stroke="url(#hbHoloGrad)" strokeWidth="1.4" strokeDasharray="16 10 4 10" opacity="0.85" />
          <ellipse cx="160" cy="160" rx="138" ry="62" fill="none" stroke="#7DD3FC" strokeWidth="1.2" opacity="0.7" />
          <ellipse cx="160" cy="160" rx="138" ry="62" fill="none" stroke="#38BDF8" strokeWidth="1" transform="rotate(60 160 160)" opacity="0.55" />
          <ellipse cx="160" cy="160" rx="138" ry="62" fill="none" stroke="#FFC107" strokeWidth="1" transform="rotate(-60 160 160)" opacity="0.5" />
        </svg>

        {/* Counter-rotating inner longitude mesh */}
        <svg
          viewBox="0 0 320 320"
          className="animate-holo-spin-rev pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <ellipse cx="160" cy="160" rx="64" ry="138" fill="none" stroke="#38BDF8" strokeWidth="1.1" opacity="0.55" />
          <ellipse cx="160" cy="160" rx="105" ry="138" fill="none" stroke="#7DD3FC" strokeWidth="0.9" opacity="0.4" />
          <circle cx="160" cy="160" r="118" fill="none" stroke="#BAE6FD" strokeWidth="0.8" strokeDasharray="3 6" opacity="0.75" />
          <circle cx="288" cy="160" r="3" fill="#FFC107" />
          <circle cx="32" cy="160" r="2.5" fill="#7DD3FC" />
          <circle cx="160" cy="24" r="3" fill="#BAE6FD" />
        </svg>

        {/* 3D tilted floor ring inside sphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 h-12 sm:h-16 w-44 sm:w-60 rounded-[100%] border border-cyan-300/70 shadow-[0_0_28px_rgba(56,189,248,0.55)]"
        />

        {/* Center Floating HB Fast Food & Ice Bar Logo */}
        <div className="animate-holo-float relative z-10 flex h-20 w-20 sm:h-28 sm:w-28 items-center justify-center rounded-full border-2 border-[#FFC107] bg-black shadow-[0_0_40px_rgba(56,189,248,0.6),0_0_25px_rgba(255,193,7,0.45)] overflow-hidden">
          <img
            src={ASSETS.hbLogoGif}
            alt="HB Fast Food & Ice Bar"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Glowing Base Disc */}
      <div
        aria-hidden="true"
        className="relative z-10 -mt-4 sm:-mt-5 h-4 sm:h-5 w-56 sm:w-80 rounded-[100%] border border-cyan-300/55 bg-cyan-400/10 shadow-[0_0_32px_rgba(56,189,248,0.5)]"
      />

      {/* Sleek Query + SEARCH... Pill matching video 00:09–00:10 */}
      <div className="relative z-10 mt-6 sm:mt-8 flex max-w-[calc(100vw-2rem)] items-center gap-3 sm:gap-4 rounded-full border-2 border-cyan-300/45 bg-white px-5 sm:px-7 py-2 sm:py-2.5 shadow-[0_0_34px_rgba(56,189,248,0.35)]">
        <span className="text-sm sm:text-base font-extrabold text-[#0C1821] max-w-[160px] sm:max-w-xs truncate">
          {query}
        </span>
        <span className="h-4 w-px shrink-0 bg-[#CBD5E1]" />
        <span className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-[#0284C7] animate-pulse shrink-0">
          Search...
        </span>
      </div>
    </div>,
    document.body
  );
}
