import { useState } from 'react';
import { Check, Clock, Flame, Heart, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import type { MenuItem } from '../types';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (item: MenuItem, quantity: number) => void;
}

export function ProductDetailModal({
  item,
  onClose,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);

  if (!item) return null;

  const handleAdd = () => {
    onAddToCart(item, qty);
    setQty(1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-modal-pop relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl bg-[#FAF5EE] text-[#1A120A] shadow-2xl grid grid-cols-1 md:grid-cols-2 border border-[#FFC107]/25">
        <div className="group relative h-64 md:h-auto overflow-hidden bg-[#1A120A]">
          <SafeImage
            src={item.image}
            alt={item.name}
            objectPosition={item.imagePosition}
            filter={item.imageFilter}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {item.badge && (
            <span className="absolute top-3 left-3 rounded-md bg-[#D62018] px-2.5 py-1 text-xs font-extrabold text-white shadow">
              {item.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
            className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-[#D62018] text-[#D62018]' : 'text-white'}`}
            />
          </button>
        </div>

        <div className="p-6 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#C27803]">
                {item.category}
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#1A120A] mt-0.5 leading-snug">
                {item.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B5C4D] hover:bg-[#EDE2D0] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-3 text-xs text-[#6B5C4D]">
            <span className="inline-flex items-center gap-1 font-bold text-[#1A120A]">
              <Star className="h-3.5 w-3.5 fill-[#F5A623] text-[#F5A623]" />
              {item.rating.toFixed(1)} ({item.reviews})
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {item.prepTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5" />
              {item.calories}
            </span>
          </div>

          <p className="mt-4 text-sm text-[#4A3B2D] leading-relaxed">{item.description}</p>

          {item.includes && (
            <ul className="mt-4 space-y-1.5 text-xs text-[#3C2F22]">
              {item.includes.map((inc) => (
                <li key={inc} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-auto pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#1A120A] tabular-nums">
                  ${(item.price * qty).toFixed(2)}
                </span>
                {item.originalPrice && (
                  <span className="text-xs text-[#8C7A68] line-through tabular-nums">
                    ${(item.originalPrice * qty).toFixed(2)}
                  </span>
                )}
              </div>

              <div className="inline-flex items-center rounded-full border border-[#DFD2BD] bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#FFC107]/30 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#FFC107]/30 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-[0.99] transition-all shadow cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              Add {qty} to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
