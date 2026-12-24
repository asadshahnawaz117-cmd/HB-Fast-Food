import { useEffect, useRef, useState } from 'react';
import type { MenuItem } from '../types';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface Hero3DStageProps {
  onSelectItem: (item: MenuItem) => void;
}

const SHOWCASE_IDS = [
  'classic-cheese-burger',
  'special-chicken-shawarma',
  'charcoal-bbq-tikka',
  'mango-ice-shake',
];

const AUTO_ROTATE_MS = 4600;

export function Hero3DStage({ onSelectItem }: Hero3DStageProps) {
  const { menuItems } = useStore();
  const stageRef = useRef<HTMLDivElement>(null);
  const [rot, setRot] = useState({ x: 4, y: -7, glareX: 30, glareY: 20 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const matched = SHOWCASE_IDS.map((id) => menuItems.find((m) => m.id === id)).filter(
    (m): m is MenuItem => Boolean(m)
  );
  const items = matched.length >= 4 ? matched : menuItems.slice(0, 4);

  useEffect(() => {
    if (isPaused || items.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, items.length]);

  const activeItem = items[activeIndex] || items[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setRot({
      x: -(py - 0.5) * 18,
      y: (px - 0.5) * 20,
      glareX: px * 100,
      glareY: py * 100,
    });
  };

  const handleMouseEnter = () => setIsPaused(true);
  const handleMouseLeave = () => {
    setIsPaused(false);
    setRot({ x: 4, y: -7, glareX: 30, glareY: 20 });
  };

  if (!activeItem) return null;

  const leftItem = items[(activeIndex + 1) % items.length];
  const rightItem = items[(activeIndex + 3) % items.length];

  return (
    <div
      ref={stageRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-md h-[360px] sm:h-[400px] flex items-center justify-center select-none"
      style={{ perspective: '1250px' }}
    >
      {/* 3D Tilting Container */}
      <div
        className="relative w-full h-full transition-transform duration-200 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
        }}
      >
        {/* Dual Rotating Glowing 3D Orbital Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 h-48 rounded-full border-2 border-[#FFC107]/45 shadow-[0_0_55px_rgba(255,193,7,0.3)] animate-stage-ring"
          style={{ transform: 'rotateX(68deg) translateZ(-44px)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-1/2 -translate-y-1/2 h-36 rounded-full border border-dashed border-[#FFE082]/40 animate-stage-ring-rev"
          style={{ transform: 'rotateX(70deg) translateZ(-28px)' }}
        />

        {/* Back Floating Left Accent Card */}
        {leftItem && (
          <button
            type="button"
            onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
            aria-label={`Show ${leftItem.name}`}
            className="hidden sm:block absolute -left-3 top-6 w-28 h-28 overflow-hidden rounded-2xl border border-[#FFC107]/50 bg-[#1A120A] shadow-2xl cursor-pointer transition-transform duration-300 hover:scale-110 animate-float-slow"
            style={{ transform: 'translateZ(26px) rotate(-7deg)' }}
          >
            <SafeImage
              src={leftItem.image}
              alt={leftItem.name}
              objectPosition={leftItem.imagePosition}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-1.5 inset-x-1.5 truncate text-[9px] font-bold text-[#FFE082]">
              {leftItem.name}
            </span>
          </button>
        )}

        {/* Back Floating Right Accent Card */}
        {rightItem && (
          <button
            type="button"
            onClick={() => setActiveIndex((activeIndex + 3) % items.length)}
            aria-label={`Show ${rightItem.name}`}
            className="hidden sm:block absolute -right-2 bottom-9 w-28 h-28 overflow-hidden rounded-2xl border border-[#FFC107]/50 bg-[#1A120A] shadow-2xl cursor-pointer transition-transform duration-300 hover:scale-110 animate-float-slow-delayed"
            style={{ transform: 'translateZ(32px) rotate(7deg)' }}
          >
            <SafeImage
              src={rightItem.image}
              alt={rightItem.name}
              objectPosition={rightItem.imagePosition}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-1.5 inset-x-1.5 truncate text-[9px] font-bold text-[#FFE082]">
              {rightItem.name}
            </span>
          </button>
        )}

        {/* Main Center Elevated 3D Dish Card with animated conic border & glare */}
        <div
          style={{ transform: 'translateZ(72px)' }}
          className="relative mx-auto top-1/2 -translate-y-1/2 w-full max-w-[295px] sm:max-w-[305px] rounded-[26px] p-[2px] hero-conic-frame shadow-[0_32px_75px_rgba(0,0,0,0.78)]"
        >
          <button
            key={activeItem.id}
            type="button"
            onClick={() => onSelectItem(activeItem)}
            className="animate-hero-card-swap group relative flex flex-col w-full overflow-hidden rounded-[24px] bg-[#140E09]/95 backdrop-blur-md text-left cursor-pointer focus:outline-none"
          >
            {/* Cursor-tracked metallic specular glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
              style={{
                background: `radial-gradient(210px circle at ${rot.glareX}% ${rot.glareY}%, rgba(255, 243, 176, 0.28), transparent 62%)`,
              }}
            />

            <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-black">
              <SafeImage
                src={activeItem.image}
                alt={activeItem.name}
                objectPosition={activeItem.imagePosition}
                filter={activeItem.imageFilter}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140E09] via-transparent to-transparent" />
              <span className="absolute top-3 left-3 rounded-full bg-[#FFC107] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1A120A] shadow">
                3D Spotlight
              </span>
              <span className="absolute top-3 right-3 rounded-full bg-[#D62018] px-2.5 py-1 text-[10px] font-extrabold text-white shadow border border-[#FFC107]/60">
                Fresh Daily
              </span>
            </div>

            <div className="relative z-10 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFC107]">
                  {activeItem.category}
                </p>
                <h3 className="text-sm sm:text-base font-extrabold text-white leading-snug truncate">
                  {activeItem.name}
                </h3>
              </div>
              <span className="text-lg font-extrabold text-[#FFC107] tabular-nums shrink-0">
                ${activeItem.price.toFixed(2)}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Selector Progress Dots underneath */}
      <div className="absolute -bottom-2 inset-x-0 flex items-center justify-center gap-2 z-30">
        {items.map((it, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Showcase ${it.name}`}
              className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 cursor-pointer ${
                isActive ? 'w-10 bg-white/25' : 'w-2.5 bg-white/35 hover:bg-white/70'
              }`}
            >
              {isActive && (
                <span
                  key={`${activeIndex}-${isPaused ? 'p' : 'r'}`}
                  className={`absolute inset-y-0 left-0 rounded-full bg-[#FFC107] ${
                    isPaused ? 'w-full' : 'animate-dot-progress'
                  }`}
                  style={{ animationDuration: `${AUTO_ROTATE_MS}ms` }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
