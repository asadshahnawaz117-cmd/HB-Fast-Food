import { useEffect, useRef, useState } from 'react';

type TitleStage = 'line' | 'draw' | 'bold';

/**
 * Continuous single-line cursive signature path (left lead-in -> "HB Fast Food"
 * flowing monoline loops -> right lead-out) inspired by the Linework video.
 */
const CURSIVE_MONOLINE_PATH =
  'M 0 92 L 42 92 ' +
  // Flowing 'H'
  'C 52 92, 60 30, 68 22 C 72 18, 70 68, 60 92 ' +
  'C 58 80, 68 58, 92 56 ' +
  'C 104 55, 112 22, 118 20 C 122 19, 114 78, 108 92 ' +
  // Connection into 'B'
  'C 118 92, 132 32, 142 22 C 146 18, 142 74, 134 92 ' +
  'C 138 56, 152 24, 174 26 C 188 28, 184 54, 156 58 ' +
  'C 186 58, 192 86, 166 91 C 148 94, 146 84, 164 82 ' +
  // Sweep into 'Fast'
  'C 192 82, 214 30, 232 24 C 244 20, 232 62, 224 92 ' +
  'C 226 68, 240 54, 258 56 ' +
  'C 246 72, 248 92, 264 90 C 276 88, 284 68, 286 58 ' +
  'C 280 78, 284 92, 298 90 C 310 88, 320 66, 324 58 ' +
  'C 332 56, 338 78, 322 90 C 312 94, 314 82, 332 82 ' +
  'C 346 82, 358 34, 366 26 C 368 48, 356 84, 368 91 C 378 95, 392 80, 404 78 ' +
  // Sweep into 'Food'
  'C 420 76, 434 28, 452 24 C 464 21, 448 68, 442 92 ' +
  'C 444 68, 458 56, 474 58 ' +
  'C 464 74, 468 92, 484 90 C 498 88, 502 64, 486 60 C 474 58, 484 72, 504 70 ' +
  'C 496 82, 502 92, 516 90 C 530 88, 534 64, 518 60 C 506 58, 518 72, 540 68 ' +
  'C 532 82, 536 92, 550 90 C 562 88, 574 36, 582 22 C 584 44, 568 82, 578 92 ' +
  // Seamless right lead-out
  'C 588 94, 602 92, 640 92';

interface LineworkHeroTitleProps {
  active?: boolean;
}

export function LineworkHeroTitle({ active = true }: LineworkHeroTitleProps) {
  const [stage, setStage] = useState<TitleStage>('line');
  const [cycle, setCycle] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!active) {
      clearTimers();
      setStage('line');
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setStage('bold');
      return;
    }

    clearTimers();
    setStage('line');

    // Beat 1: glowing baseline appears -> Beat 2: monoline script writes -> Beat 3: bold title + arched underline
    timersRef.current.push(window.setTimeout(() => setStage('draw'), 180));
    timersRef.current.push(window.setTimeout(() => setStage('bold'), 1950));
    // Gentle periodic replay just like the Linework showcase video
    timersRef.current.push(window.setTimeout(() => setCycle((c) => c + 1), 7600));

    return clearTimers;
  }, [active, cycle]);

  const handleReplay = () => {
    if (stage === 'bold') {
      setCycle((c) => c + 1);
    }
  };

  const isBold = stage === 'bold';
  const isDrawing = stage === 'draw';

  return (
    <div
      onMouseEnter={handleReplay}
      onClick={handleReplay}
      className="relative mt-1 cursor-pointer select-none"
      title="HB Fast Food & Ice Bar"
    >
      {/* Subtle baseline sweep (Beat 1) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 right-0 bottom-2 h-[2px] origin-left rounded-full bg-gradient-to-r from-[#FFC107]/85 via-[#FFE082] to-[#FFC107]/70 transition-all duration-500 ${
          stage === 'line' ? 'scale-x-100 opacity-90' : 'scale-x-0 opacity-0'
        }`}
      />

      {/* Continuous Single-Line Cursive Signature Draw (Beat 2) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -top-2 bottom-0 flex items-center transition-all duration-500 ${
          isDrawing
            ? 'opacity-100 scale-100 translate-y-0'
            : isBold
              ? 'opacity-0 scale-y-[0.18] translate-y-7'
              : 'opacity-0'
        }`}
      >
        <svg
          key={cycle}
          viewBox="0 0 640 112"
          fill="none"
          className="w-full max-w-[540px] h-auto overflow-visible"
        >
          <defs>
            <linearGradient id="lineworkGoldStroke" x1="0" y1="0" x2="640" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFC107" />
              <stop offset="50%" stopColor="#FFE58F" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path
            d={CURSIVE_MONOLINE_PATH}
            stroke="url(#lineworkGoldStroke)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            style={{
              strokeDasharray: 1,
              strokeDashoffset: isDrawing ? 0 : 1,
              transition: isDrawing
                ? 'stroke-dashoffset 1650ms cubic-bezier(0.32, 0.08, 0.24, 1)'
                : 'none',
              filter: 'drop-shadow(0 0 8px rgba(255, 193, 7, 0.65))',
            }}
          />
        </svg>
      </div>

      {/* Bold Display Headline (Beat 3 — snaps in cleanly above curved gold underline) */}
      <div
        className={`transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isBold
            ? 'opacity-100 scale-100 translate-y-0 blur-0'
            : 'opacity-0 scale-95 translate-y-3 blur-[3px]'
        }`}
      >
        <h1 className="font-display italic text-[34px] sm:text-5xl lg:text-6xl font-extrabold text-gold-shimmer leading-[1.08] tracking-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)] text-balance">
          HB Fast Food &amp; Ice Bar
        </h1>

        {/* Arched Underline Stroke (exactly matching "Hello." curved underline in video) */}
        <svg
          viewBox="0 0 420 14"
          fill="none"
          aria-hidden="true"
          className="mt-1.5 w-[86%] max-w-[440px] h-3 overflow-visible"
        >
          <path
            d="M 2 9 Q 210 2 418 9"
            stroke="#FFC107"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength={1}
            style={{
              strokeDasharray: 1,
              strokeDashoffset: isBold ? 0 : 1,
              transition: 'stroke-dashoffset 520ms cubic-bezier(0.22, 1, 0.36, 1) 80ms',
              filter: 'drop-shadow(0 0 8px rgba(255, 193, 7, 0.55))',
            }}
          />
        </svg>
      </div>
    </div>
  );
}
