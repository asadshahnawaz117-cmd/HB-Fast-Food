import { useState } from 'react';
import { ArrowRight, Check, Copy, Heart, ShoppingBag } from 'lucide-react';
import { ASSETS, OFFER_PROMOS } from '../data/storeData';
import type { MenuItem, PageRoute } from '../types';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';

interface OffersPageProps {
  onAddToCart: (item: MenuItem) => void;
  onApplyPromo: (code: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onNavigate: (page: PageRoute) => void;
}

export function OffersPage({
  onAddToCart,
  onApplyPromo,
  favorites,
  onToggleFavorite,
  onNavigate,
}: OffersPageProps) {
  const { menuItems } = useStore();
  const [copiedCode, setCopiedCode] = useState('');

  const handleCopyCode = (code: string) => {
    onApplyPromo(code);
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleGrabOffer = (linkedMenuId: string, code: string) => {
    const found = menuItems.find((m) => m.id === linkedMenuId);
    if (found) onAddToCart(found);
    onApplyPromo(code);
    onNavigate('order');
  };

  return (
    <div className="bg-[#0C0805] text-[#FAF5EE] min-h-[75vh]">
      {/* Dark Special Offers Hero with Shawarma & Burgers (NO pizza!) */}
      <section className="relative overflow-hidden border-b border-[#FFC107]/20">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.shawarmaPlatter}
            alt="Special shawarma and burger offers at HB Fast Food & Ice Bar"
            objectPosition="78% 50%"
            className="h-full w-full object-cover animate-hero-zoom opacity-70"
          />
          <div className="hero-vignette absolute inset-0" />
        </div>
        <Ambient3DBackdrop />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-lg">
              <p className="animate-hero-rise hero-delay-1 font-display italic text-2xl sm:text-3xl text-[#FAF5EE] font-semibold">
                Our Special
              </p>
              <h1 className="animate-hero-rise hero-delay-2 font-display italic text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gold-shimmer leading-tight">
                Offers
              </h1>
              <p className="animate-hero-rise hero-delay-3 mt-2 text-base font-medium text-[#EFE3D2]">
                Don&apos;t Miss Our Amazing Burger, Shawarma &amp; BBQ Deals!
              </p>
              <button
                type="button"
                onClick={() => handleGrabOffer('shawarma-deal', 'HB20')}
                className="btn-shimmer animate-hero-rise hero-delay-4 mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-6 py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-95 transition-all shadow-lg cursor-pointer"
              >
                Order Now
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Iconic Red Offer Burst Badge */}
            <div className="self-start lg:self-center animate-soft-float">
              <div className="relative -rotate-6 rounded-2xl bg-gradient-to-br from-[#E62A1F] to-[#A6120B] px-7 py-5 shadow-2xl border-2 border-[#FFC107]/80 text-center max-w-xs">
                <p className="font-display text-4xl sm:text-5xl font-extrabold text-white leading-none">
                  20% OFF
                </p>
                <p className="mt-1.5 text-lg font-bold text-[#FFE885]">
                  Burgers &amp; Shawarma
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyCode('HB20')}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3.5 py-1 text-xs font-bold text-white hover:bg-black/55 transition-colors cursor-pointer"
                >
                  {copiedCode === 'HB20' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#FFC107]" />
                      Code HB20 Applied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Use Code: HB20
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Gold-Bordered Offer Cards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {OFFER_PROMOS.map((offer) => {
            const isFav = favorites.includes(offer.linkedMenuId);
            const isCopied = copiedCode === offer.code;
            return (
              <article
                key={offer.id}
                className="card-animated-border group relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-[#1E140B] to-[#110B06] border border-[#FFC107]/45 p-5 shadow-xl hover:border-[#FFC107] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display italic text-2xl font-extrabold text-[#FFC107]">
                      {offer.title}
                    </h2>
                    <p className="text-base font-bold text-white">{offer.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(offer.linkedMenuId)}
                    aria-label={`Favorite ${offer.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Heart
                      className={`h-4 w-4 ${isFav ? 'fill-[#D62018] text-[#D62018]' : 'text-white'}`}
                    />
                  </button>
                </div>

                <p className="mt-1 text-xs text-[#D6C7B6]">{offer.itemsSummary}</p>

                <div className="my-4 h-44 w-full overflow-hidden rounded-xl border border-white/10">
                  <SafeImage
                    src={offer.image}
                    alt={offer.title}
                    objectPosition={offer.imagePosition}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="mt-auto flex items-end justify-between gap-3">
                  <div>
                    <span className="text-xs text-[#B5A28E] line-through tabular-nums block">
                      ${offer.originalPrice.toFixed(2)}
                    </span>
                    <span className="text-3xl font-extrabold text-white tabular-nums">
                      ${offer.price.toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleGrabOffer(offer.linkedMenuId, offer.code)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC107] px-4 py-2.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Claim Offer
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-[#C7B7A5]">
                  <span className="truncate">{offer.expiresNote}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(offer.code)}
                    className="font-bold text-[#FFC107] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isCopied ? 'Applied!' : offer.code}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Light bonus strip */}
        <div className="mt-12 rounded-2xl bg-[#FAF5EE] text-[#1A120A] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5">
          <div>
            <h3 className="font-display text-2xl font-extrabold">First time ordering online?</h3>
            <p className="mt-1 text-sm text-[#6B5C4D]">
              Apply welcome code <strong className="text-[#1A120A]">HB15</strong> in your cart for 15% off any order, plus free delivery over $20.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onApplyPromo('HB15');
              onNavigate('menu');
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#1A120A] px-6 py-3 text-sm font-bold text-[#FFC107] hover:bg-[#2F2114] whitespace-nowrap cursor-pointer"
          >
            Apply HB15 &amp; Shop
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
