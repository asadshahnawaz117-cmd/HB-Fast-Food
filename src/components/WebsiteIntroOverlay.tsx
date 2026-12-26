import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/storeData';

interface WebsiteIntroOverlayProps {
  onComplete: () => void;
}

type IntroPhase = 'logo' | 'pen-capped' | 'uncap' | 'writing' | 'recap' | 'exit';

const FLOATING_MOTES = [
  { top: '14%', left: '12%', size: 6, delay: '0s' },
  { top: '22%', left: '84%', size: 5, delay: '0.7s' },
  { top: '34%', left: '20%', size: 4, delay: '1.4s' },
  { top: '30%', left: '72%', size: 7, delay: '0.4s' },
  { top: '52%', left: '88%', size: 5, delay: '1.9s' },
  { top: '66%', left: '10%', size: 6, delay: '1.1s' },
  { top: '78%', left: '76%', size: 5, delay: '0.2s' },
  { top: '84%', left: '34%', size: 4, delay: '1.6s' },
  { top: '18%', left: '48%', size: 4, delay: '2.1s' },
];

export function WebsiteIntroOverlay({ onComplete }: WebsiteIntroOverlayProps) {
  const [phase, setPhase] = useState<IntroPhase>('logo');
  const [writeProgress, setWriteProgress] = useState(0);
  const [penHovered, setPenHovered] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  const [coords, setCoords] = useState({
    textLeft: 120,
    textWidth: 360,
    baselineY: 205,
    dockCenterX: 340,
    dockCenterY: 345,
    isCompact: false,
  });

  const finishedRef = useRef(false);
  const handleFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('exit');
    window.setTimeout(() => {
      onComplete();
    }, 520);
  }, [onComplete]);

  // Skip immediately if reduced motion is enabled
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onComplete();
    }
  }, [onComplete]);

  // Measure exact text & dock coordinates so the gold nib touches the ink baseline accurately
  const measureCoords = useCallback(() => {
    const stage = stageRef.current;
    const textEl = textRef.current;
    const lineEl = lineRef.current;
    const dockEl = dockRef.current;
    if (!stage || !textEl || !lineEl || !dockEl) return;

    const sRect = stage.getBoundingClientRect();
    const tRect = textEl.getBoundingClientRect();
    const lRect = lineEl.getBoundingClientRect();
    const dRect = dockEl.getBoundingClientRect();

    setCoords({
      textLeft: tRect.left - sRect.left,
      textWidth: Math.max(tRect.width, 160),
      baselineY: lRect.top - sRect.top - 2,
      dockCenterX: dRect.left - sRect.left + dRect.width / 2,
      dockCenterY: dRect.top - sRect.top + dRect.height / 2,
      isCompact: sRect.width < 520,
    });
  }, []);

  useLayoutEffect(() => {
    measureCoords();
    window.addEventListener('resize', measureCoords);
    return () => window.removeEventListener('resize', measureCoords);
  }, [measureCoords, phase]);

  // Re-measure once Great Vibes webfont settles
  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (active) measureCoords();
      });
    }
    return () => {
      active = false;
    };
  }, [measureCoords]);

  // Timeline choreography:
  // 1) Full-screen Logo (0ms -> 1850ms)
  // 2) Capped Pen resting (1850ms -> 2400ms)
  // 3) Uncap & move pen to ink start (2400ms -> 3100ms)
  // 4) Pen writes "Welcome to my website" (3100ms -> 5350ms)
  // 5) Pen returns & cap snaps closed (5350ms -> 6150ms)
  // 6) Smooth open into live website (6150ms -> 6670ms)
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setPhase('pen-capped');
      measureCoords();
    }, 1850);
    const t2 = window.setTimeout(() => setPhase('uncap'), 2400);
    const t3 = window.setTimeout(() => setPhase('writing'), 3100);
    const t4 = window.setTimeout(() => setPhase('recap'), 5400);
    const t5 = window.setTimeout(() => handleFinish(), 6200);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [handleFinish, measureCoords]);

  // Smooth 60fps writing progress during 'writing' phase
  useEffect(() => {
    if (phase !== 'writing') return;

    let rafId = 0;
    const duration = 2200;
    const start = performance.now();

    const step = (now: number) => {
      const raw = Math.min((now - start) / duration, 1);
      // Smooth calligraphic ease-in-out
      const eased =
        raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      setWriteProgress(eased);
      if (raw < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setWriteProgress(1);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  // Calculate pen nib position & rotation for every phase
  const penScale = coords.isCompact ? 0.72 : 1;
  // Total capped pen spans x=-35 to x=+235 relative to nib tip -> center at +100
  const dockNibX = coords.dockCenterX - 100 * penScale;
  const dockNibY = coords.dockCenterY;

  let nibX = dockNibX;
  let nibY = dockNibY;
  let penAngle = 0; // 0deg = horizontal barrel to right, nib pointing left
  let transitionMs = 620;

  if (phase === 'uncap') {
    nibX = coords.textLeft + 2;
    nibY = coords.baselineY;
    penAngle = -36;
    transitionMs = 640;
  } else if (phase === 'writing') {
    const strokeOscillation =
      Math.sin(writeProgress * Math.PI * 24) * 5.5 * Math.sin(writeProgress * Math.PI);
    nibX = coords.textLeft + writeProgress * coords.textWidth;
    nibY = coords.baselineY + strokeOscillation;
    penAngle = -37 + Math.sin(writeProgress * Math.PI * 12) * 2.5;
    transitionMs = 0; // driven live by requestAnimationFrame
  } else if (phase === 'recap') {
    nibX = dockNibX;
    nibY = dockNibY;
    penAngle = 0;
    transitionMs = 560;
  }

  // Cap transforms: docked flush against barrel trim ring (-37), or resting detached to left like video
  const isCapDetached = phase === 'uncap' || phase === 'writing';
  const capOffsetX = isCapDetached
    ? coords.dockCenterX - 145 * penScale
    : dockNibX - 37 * penScale;
  const capOffsetY = isCapDetached ? dockNibY + (coords.isCompact ? 26 : 30) : dockNibY;

  const isPenStage = phase !== 'logo';
  const showLogoStage = phase === 'logo';
  const revealedPercent =
    phase === 'writing' ? writeProgress * 100 : phase === 'recap' || phase === 'exit' ? 100 : 0;

  return (
    <div
      role="dialog"
      aria-label="Welcome to HB Fast Food & Ice Bar"
      className={`fixed inset-0 z-[100] overflow-hidden select-none transition-all duration-500 ease-out ${
        phase === 'exit' ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Skip Button (always accessible) */}
      <button
        type="button"
        onClick={handleFinish}
        className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-[110] rounded-full px-4 py-1.5 text-xs font-extrabold tracking-wide backdrop-blur-md transition-all cursor-pointer ${
          showLogoStage
            ? 'border border-[#FFC107]/45 bg-[#1C140D]/80 text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A]'
            : 'border border-[#1A120A]/15 bg-white/75 text-[#1A120A] hover:bg-[#1A120A] hover:text-[#FFC107]'
        }`}
      >
        Skip →
      </button>

      {/* ===================================================================== */}
      {/* ACT 1: FULL-SCREEN HB FAST FOOD & ICE BAR LOGO REVEAL                */}
      {/* ===================================================================== */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center bg-[#0C0805] px-6 text-center transition-all duration-700 ${
          showLogoStage
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-105 pointer-events-none'
        }`}
      >
        {/* Warm golden halo backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] sm:h-[560px] sm:w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,193,7,0.22)_0%,rgba(232,150,17,0.06)_48%,transparent_72%)]" />
          <div className="orbit-spin-slow absolute left-1/2 top-1/2 h-[290px] w-[290px] sm:h-[380px] sm:w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#FFC107]/30" />
          <div className="orbit-spin-reverse absolute left-1/2 top-1/2 h-[240px] w-[240px] sm:h-[310px] sm:w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FFC107]/20" />
        </div>

        <div className="animate-intro-logo relative flex flex-col items-center">
          <div className="relative flex h-40 w-40 sm:h-52 sm:w-52 items-center justify-center rounded-full border-[3px] border-[#FFC107] bg-[#140E09] p-1.5 shadow-[0_0_65px_rgba(255,193,7,0.45)]">
            <img
              src={ASSETS.hbLogoGif}
              alt="HB Fast Food & Ice Bar Logo"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <p className="mt-7 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.28em] text-[#FFC107]">
            Faisalabad · Grill &amp; Ice Bar
          </p>
          <h1 className="mt-2 font-display italic text-3xl sm:text-5xl md:text-6xl font-extrabold text-gold-shimmer">
            HB Fast Food &amp; Ice Bar
          </h1>
          <div className="mt-5 h-0.5 w-24 rounded-full bg-gradient-to-r from-transparent via-[#FFC107] to-transparent" />
        </div>
      </div>

      {/* ===================================================================== */}
      {/* ACT 2: FOUNTAIN PEN UNCAPS & WRITES "Welcome to my website"          */}
      {/* ===================================================================== */}
      <div
        className={`absolute inset-0 flex items-center justify-center bg-[#F6F2E9] text-[#1A120A] transition-opacity duration-700 ${
          isPenStage ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Subtle parchment radial depth & floating ink/gold motes */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(255,255,255,0.65) 0%, rgba(246,242,233,0.92) 60%, rgba(235,227,210,1) 100%)',
          }}
        />
        {FLOATING_MOTES.map((mote, idx) => (
          <span
            key={idx}
            className="animate-intro-mote pointer-events-none absolute rounded-full border border-[#C8B99B]/55 bg-white/80"
            style={{
              top: mote.top,
              left: mote.left,
              width: mote.size,
              height: mote.size,
              animationDelay: mote.delay,
            }}
          />
        ))}

        {/* Centered Interactive Writing Stage */}
        <div
          ref={stageRef}
          className="relative mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-4 py-10 sm:py-14"
        >
          {/* Top Brand Pill (inspired by video's top pill) */}
          <div className="mb-10 sm:mb-12 inline-flex items-center gap-2 rounded-full border border-[#DDD3C0] bg-white/85 px-4 py-1.5 shadow-sm">
            <img
              src={ASSETS.hbLogoGif}
              alt=""
              className="h-5 w-5 rounded-full object-cover border border-[#FFC107]"
            />
            <span className="text-xs font-bold tracking-wide text-[#2A2016]">
              HB Fast Food &amp; Ice Bar
            </span>
          </div>

          {/* Calligraphy Headline + Ruled Ink Baseline */}
          <div className="relative flex w-full flex-col items-center">
            <div className="relative flex min-h-[76px] sm:min-h-[104px] items-end justify-center pb-2">
              <span
                ref={textRef}
                onMouseEnter={() => setPenHovered(true)}
                onMouseLeave={() => setPenHovered(false)}
                className={`font-calligraphy inline-block whitespace-nowrap text-[42px] sm:text-[66px] md:text-[78px] leading-[1.15] tracking-normal text-[#172F7E] transition-all duration-300 ${
                  penHovered ? 'drop-shadow-[0_6px_16px_rgba(23,47,126,0.28)]' : ''
                }`}
                style={{
                  clipPath: `inset(-24px ${Math.max(0, 100 - revealedPercent)}% -28px -12px)`,
                }}
              >
                Welcome to my website
              </span>
            </div>

            {/* Thin Ruled Baseline Line */}
            <div
              ref={lineRef}
              className="h-[1px] w-[88%] max-w-[540px] bg-gradient-to-r from-transparent via-[#C7BCA8] to-transparent"
            />
          </div>

          {/* Subtle Brand Subtitle */}
          <p className="mt-6 max-w-md text-center text-xs sm:text-sm font-medium text-[#6B5C4D] leading-relaxed">
            Crafted fresh in Faisalabad — flame-grilled burgers, smoky BBQ, and ice-cold shakes.
          </p>

          {/* Horizontal Resting Dock Reference (empty layout placeholder) */}
          <div ref={dockRef} className="mt-10 sm:mt-12 h-10 w-72" aria-hidden="true" />

          {/* Live Ink Glow Sparkle at Nib Tip while Writing */}
          {phase === 'writing' && (
            <span
              className="pointer-events-none absolute z-30 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2B50C6]/45 blur-[2px]"
              style={{
                left: `${nibX}px`,
                top: `${nibY}px`,
              }}
            />
          )}

          {/* DETACHABLE PEN CAP (docked over nib OR resting below-left like the video) */}
          <div
            className="pointer-events-none absolute left-0 top-0 z-30 transition-all ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `translate3d(${capOffsetX}px, ${capOffsetY}px, 0) translateY(-50%) scale(${penScale})`,
              transformOrigin: 'left center',
              transitionDuration: '580ms',
            }}
          >
            <svg
              width="102"
              height="36"
              viewBox="0 0 102 36"
              fill="none"
              className="drop-shadow-[0_10px_12px_rgba(12,18,40,0.22)]"
            >
              <defs>
                <linearGradient id="capNavy" x1="0" y1="0" x2="0" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#263673" />
                  <stop offset="42%" stopColor="#141E46" />
                  <stop offset="100%" stopColor="#0A1026" />
                </linearGradient>
                <linearGradient id="goldTrim" x1="0" y1="0" x2="0" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF0B3" />
                  <stop offset="45%" stopColor="#E6B33D" />
                  <stop offset="100%" stopColor="#9C7116" />
                </linearGradient>
              </defs>
              {/* Gold top finial */}
              <rect x="2" y="13" width="6" height="10" rx="3" fill="url(#goldTrim)" />
              {/* Cap body */}
              <path
                d="M7 9.5 C7 8 10 7.5 14 7.5 L92 7.5 L92 28.5 L14 28.5 C10 28.5 7 28 7 26.5 Z"
                fill="url(#capNavy)"
              />
              {/* Specular highlight streak */}
              <rect x="14" y="10" width="70" height="3" rx="1.5" fill="white" opacity="0.22" />
              {/* Gold cap band */}
              <rect x="86" y="7" width="8" height="22" rx="1.5" fill="url(#goldTrim)" />
              {/* Gold pocket clip */}
              <path
                d="M16 5.5 L68 5.5 C71 5.5 73 7 73 8.5 C73 9.8 71 10.5 68 10.5 L18 10.5 Z"
                fill="url(#goldTrim)"
              />
            </svg>
          </div>

          {/* FOUNTAIN PEN BARREL + GOLD NIB (Anchor exact at (0, 18) = Nib Tip!) */}
          <div
            className="pointer-events-none absolute left-0 top-0 z-20"
            style={{
              transform: `translate3d(${nibX}px, ${nibY}px, 0) translateY(-50%) rotate(${penAngle}deg) scale(${penScale})`,
              transformOrigin: '0px 50%',
              transition:
                transitionMs > 0
                  ? `transform ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
                  : 'none',
            }}
          >
            <svg
              width="240"
              height="36"
              viewBox="0 0 240 36"
              fill="none"
              className="drop-shadow-[0_14px_18px_rgba(12,18,40,0.24)]"
            >
              <defs>
                <linearGradient id="penBodyNavy" x1="0" y1="0" x2="0" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2A3B7A" />
                  <stop offset="45%" stopColor="#141F48" />
                  <stop offset="100%" stopColor="#090E24" />
                </linearGradient>
                <linearGradient id="nibGold" x1="0" y1="10" x2="36" y2="26" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF4C2" />
                  <stop offset="50%" stopColor="#E6B640" />
                  <stop offset="100%" stopColor="#9A6F14" />
                </linearGradient>
              </defs>

              {/* Gleaming Gold Fountain Nib — Tip touches exact x=0, y=18! */}
              <path
                d="M0 18 L24 11.5 L34 12.5 L34 23.5 L24 24.5 Z"
                fill="url(#nibGold)"
              />
              {/* Nib breather hole & ink slit */}
              <line x1="1" y1="18" x2="17" y2="18" stroke="#5C4007" strokeWidth="1.1" />
              <circle cx="18.5" cy="18" r="1.7" fill="#5C4007" />

              {/* Dark grip section */}
              <path d="M33 11.5 L58 9.5 L58 26.5 L33 24.5 Z" fill="#12141E" />
              {/* Gold grip trim ring */}
              <rect x="57" y="8.5" width="7" height="19" rx="1.5" fill="url(#nibGold)" />

              {/* Lacquered Navy Barrel */}
              <path
                d="M64 8.5 L220 9.5 C227 9.5 231 12.5 231 18 C231 23.5 227 26.5 220 26.5 L64 27.5 Z"
                fill="url(#penBodyNavy)"
              />
              {/* Barrel specular sheen */}
              <rect x="70" y="11" width="144" height="3" rx="1.5" fill="white" opacity="0.22" />
              {/* End gold ring & tail finial */}
              <rect x="218" y="9.2" width="4.5" height="17.6" rx="1" fill="url(#nibGold)" />
              <rect x="229" y="13.5" width="6" height="9" rx="3" fill="url(#nibGold)" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
