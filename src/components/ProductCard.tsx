import { useRef, useState } from 'react';
import { Check, Heart, Plus, Star } from 'lucide-react';
import type { MenuItem } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  item: MenuItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (item: MenuItem) => void;
  onOpenDetail?: (item: MenuItem) => void;
  compact?: boolean;
}

export function ProductCard({
  item,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onOpenDetail,
  compact = false,
}: ProductCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [heartPopping, setHeartPopping] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(item);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
  };

  const handleHeart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(item.id);
    setHeartPopping(true);
    window.setTimeout(() => setHeartPopping(false), 380);
  };

  return (
    <article
      ref={cardRef}
      onClick={() => onOpenDetail?.(item)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)',
      }}
      className={`card-animated-border group relative flex h-full flex-col bg-white rounded-2xl border border-[#E7DAC6] overflow-hidden shadow-sm hover:shadow-[0_22px_42px_rgba(26,18,10,0.18)] hover:border-[#FFC107]/70 transition-[transform,box-shadow,border-color] duration-200 ease-out will-change-transform ${
        onOpenDetail ? 'cursor-pointer' : ''
      }`}
    >
      {/* Dynamic cursor-tracked golden spotlight glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 193, 7, 0.2), transparent 65%)`,
        }}
      />

      <div className="relative w-full shrink-0 overflow-hidden bg-[#1A120A] aspect-[4/3]">
        <SafeImage
          src={item.image}
          alt={item.name}
          objectPosition={item.imagePosition}
          filter={item.imageFilter}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/45 to-transparent" />

        {item.badge && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-md bg-[#D62018] px-2 py-0.5 text-[11px] font-bold tracking-wide text-white shadow">
            {item.badge}
          </span>
        )}

        <button
          type="button"
          onClick={handleHeart}
          aria-label={isFavorite ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
          className="absolute top-2.5 right-2.5 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80 cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 transition-transform ${
              isFavorite ? 'fill-[#D62018] text-[#D62018]' : 'text-white'
            } ${heartPopping ? 'animate-heart-pop' : ''}`}
          />
        </button>
      </div>

      <div className={`relative z-10 flex flex-1 flex-col ${compact ? 'p-3.5' : 'p-4'}`}>
        <h3
          className={`font-bold text-[#1A120A] leading-snug line-clamp-2 ${
            compact ? 'text-[15px] min-h-[2.6rem]' : 'text-base min-h-[2.75rem]'
          }`}
        >
          {item.name}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6B5C4D]">
          <div className="flex items-center gap-0.5" aria-label={`Rated ${item.rating} out of 5`}>
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`h-3.5 w-3.5 ${
                  idx < Math.round(item.rating)
                    ? 'fill-[#F5A623] text-[#F5A623]'
                    : 'fill-[#E7DAC6] text-[#E7DAC6]'
                }`}
              />
            ))}
          </div>
          <span className="tabular-nums">({item.reviews})</span>
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-[#1A120A] tabular-nums">
              ${item.price.toFixed(2)}
            </span>
            {item.originalPrice && (
              <span className="text-xs text-[#8C7A68] line-through tabular-nums">
                ${item.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <div className="relative shrink-0">
            {justAdded && (
              <span
                aria-hidden="true"
                className="animate-plus-one pointer-events-none absolute left-1/2 -top-2 z-30 rounded-full bg-[#1D7A3A] px-2 py-0.5 text-[10px] font-extrabold text-white shadow-lg whitespace-nowrap"
              >
                +1 Added
              </span>
            )}
            <button
              type="button"
              onClick={handleAdd}
              className={`btn-shimmer inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                justAdded
                  ? 'bg-[#1D7A3A] text-white scale-105'
                  : 'bg-[#FFC107] text-[#1A120A] hover:bg-[#F5B000] active:scale-95'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  Add
                  <Plus className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
