import { useRef, useState } from 'react';
import { MENU_ITEMS } from '../data/storeData';
import type { MenuItem } from '../types';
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

export function Hero3DStage({ onSelectItem }: Hero3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [rot, setRot] = useState({ x: 4, y: -8 });
  const [activeIndex, setActiveIndex] = useState(0);

  const items = SHOWCASE_IDS.map((id) => MENU_ITEMS.find((m) => m.id === id)).filter(
    (m): m is MenuItem => Boolean(m)
  );

  const activeItem = items[activeIndex] || items[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setRot({
      x: -py * 16,
      y: px * 18,
    });
  };

  const handleMouseLeave = () => {
    setRot({ x: 4, y: -8 });
  };

  if (!activeItem) return null;

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-md h-[350px] sm:h-[390px] flex items-center justify-center select-none"
      style={{ perspective: '1200px' }}
    >
      {/* 3D Tilting Container */}
      <div
        className="relative w-full h-full transition-transform duration-200 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
        }}
      >
        {/* Glowing 3D Orbital Ring behind the featured dish */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 h-48 rounded-full border-2 border-[#FFC107]/45 shadow-[0_0_50px_rgba(255,193,7,0.28)]"
          style={{
            transform: 'rotateX(68deg) translateZ(-40px)',
          }}
        />

        {/* Back Floating Accent Card (Shawarma / Next item) */}
        <div
          className="hidden sm:block absolute -left-3 top-6 w-28 h-28 overflow-hidden rounded-2xl border border-[#FFC107]/45 bg-[#1A120A] shadow-2xl cursor-pointer transition-transform duration-300 hover:scale-105"
          style={{ transform: 'translateZ(24px) rotate(-6deg)' }}
          onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
        >
          <SafeImage
            src={items[(activeIndex + 1) % items.length].image}
            alt={items[(activeIndex + 1) % items.length].name}
            objectPosition={items[(activeIndex + 1) % items.length].imagePosition}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Back Floating Right Accent Card (Ice Bar Shake) */}
        <div
          className="hidden sm:block absolute -right-2 bottom-8 w-28 h-28 overflow-hidden rounded-2xl border border-[#FFC107]/45 bg-[#1A120A] shadow-2xl cursor-pointer transition-transform duration-300 hover:scale-105"
          style={{ transform: 'translateZ(30px) rotate(7deg)' }}
          onClick={() => setActiveIndex((activeIndex + 3) % items.length)}
        >
          <SafeImage
            src={items[(activeIndex + 3) % items.length].image}
            alt={items[(activeIndex + 3) % items.length].name}
            objectPosition={items[(activeIndex + 3) % items.length].imagePosition}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Main Center Elevated 3D Dish Card */}
        <button
          type="button"
          onClick={() => onSelectItem(activeItem)}
          style={{ transform: 'translateZ(68px)' }}
          className="group relative mx-auto top-1/2 -translate-y-1/2 flex flex-col w-64 sm:w-72 overflow-hidden rounded-3xl border-2 border-[#FFC107]/70 bg-[#140E09]/92 backdrop-blur-md shadow-[0_30px_70px_rgba(0,0,0,0.75)] text-left cursor-pointer focus:outline-none"
        >
          <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-black">
            <SafeImage
              src={activeItem.image}
              alt={activeItem.name}
              objectPosition={activeItem.imagePosition}
              filter={activeItem.imageFilter}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140E09] via-transparent to-transparent" />
            <span className="absolute top-3 left-3 rounded-full bg-[#FFC107] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1A120A] shadow">
              3D Spotlight
            </span>
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFC107]">
                {activeItem.category}
              </p>
              <h3 className="text-base font-extrabold text-white truncate">
                {activeItem.name}
              </h3>
            </div>
            <span className="text-lg font-extrabold text-[#FFC107] tabular-nums shrink-0">
              ${activeItem.price.toFixed(2)}
            </span>
          </div>
        </button>

        {/* Floating Price/Freshness Pill in 3D foreground */}
        <div
          style={{ transform: 'translateZ(95px)' }}
          className="pointer-events-none absolute top-4 right-2 sm:right-4 rounded-xl bg-[#D62018] px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xl border border-[#FFC107]/60"
        >
          Fresh Daily
        </div>
      </div>

      {/* Selector Dots underneath */}
      <div className="absolute -bottom-2 inset-x-0 flex items-center justify-center gap-2 z-30">
        {items.map((it, idx) => (
          <button
            key={it.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Showcase ${it.name}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex ? 'w-7 bg-[#FFC107]' : 'w-2 bg-white/35 hover:bg-white/65'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
