import { ArrowRight, Check, ShoppingBag, Star } from 'lucide-react';
import { ASSETS } from '../data/storeData';
import type { MenuItem, PageRoute } from '../types';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';

interface CombosPageProps {
  onAddToCart: (item: MenuItem) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenDetail: (item: MenuItem) => void;
}

export function CombosPage({ onAddToCart, onNavigate, onOpenDetail }: CombosPageProps) {
  const { menuItems } = useStore();
  const combos = menuItems.filter((item) => item.category === 'Combos');

  return (
    <div className="bg-[#FAF5EE] min-h-[75vh]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0C0805]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.burgerFeast}
            alt="HB Fast Food & Ice Bar signature meal combos"
            objectPosition="75% 52%"
            className="h-full w-full object-cover animate-hero-zoom opacity-55"
          />
          <div className="hero-vignette absolute inset-0" />
        </div>
        <Ambient3DBackdrop />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <p className="animate-hero-rise hero-delay-1 font-display italic text-2xl sm:text-3xl text-[#FAF5EE] font-semibold">
            Value Packed
          </p>
          <h1 className="animate-hero-rise hero-delay-2 font-display italic text-5xl sm:text-6xl font-extrabold text-gold-shimmer">
            Combos &amp; Deals
          </h1>
          <p className="animate-hero-rise hero-delay-3 mt-3 text-sm sm:text-base text-[#EAE0D0] max-w-lg">
            More crunch, more spice, bigger savings. Bundle burgers, chicken shawarmas, charcoal BBQ tikka, crispy zinger, cream chaat, and chilled Ice Bar shakes for solo feasts or family nights.
          </p>
        </div>
      </section>

      {/* Combos Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {combos.map((combo, idx) => (
            <ScrollReveal key={combo.id} variant="tilt-in" delayMs={idx * 75} className="h-full">
              <article
                onClick={() => onOpenDetail(combo)}
                className="card-animated-border group flex h-full flex-col sm:flex-row overflow-hidden rounded-2xl bg-white border border-[#E7DAC6] shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <div className="relative sm:w-56 lg:w-64 shrink-0 h-56 sm:h-auto overflow-hidden bg-[#1A120A]">
                  <SafeImage
                    src={combo.image}
                    alt={combo.name}
                    objectPosition={combo.imagePosition}
                    filter={combo.imageFilter}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {combo.badge && (
                    <span className="absolute top-3 left-3 rounded-md bg-[#D62018] px-2.5 py-1 text-xs font-extrabold text-white shadow">
                      {combo.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-1.5 text-xs text-[#6B5C4D]">
                    <Star className="h-3.5 w-3.5 fill-[#F5A623] text-[#F5A623]" />
                    <span className="font-bold text-[#1A120A] tabular-nums">{combo.rating.toFixed(1)}</span>
                    <span className="tabular-nums">({combo.reviews} reviews)</span>
                  </div>

                  <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#1A120A]">
                    {combo.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#6B5C4D] leading-relaxed">
                    {combo.description}
                  </p>

                  {combo.includes && (
                    <ul className="mt-4 space-y-1.5 text-xs text-[#3C2F22]">
                      {combo.includes.map((inc) => (
                        <li key={inc} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                    <div>
                      {combo.originalPrice && (
                        <span className="text-xs text-[#8C7A68] line-through block tabular-nums">
                          ${combo.originalPrice.toFixed(2)}
                        </span>
                      )}
                      <span className="text-2xl font-extrabold text-[#1A120A] tabular-nums">
                        ${combo.price.toFixed(2)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(combo);
                      }}
                      className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-5 py-2.5 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-95 transition-all cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Add Combo
                    </button>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 rounded-2xl bg-[#120C07] border border-[#FFC107]/30 px-6 py-8 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <div>
            <h3 className="font-display italic text-2xl font-extrabold text-[#FFC107]">
              Want extra savings on your combo?
            </h3>
            <p className="mt-1 text-sm text-[#D6C7B6]">
              Check out active promo codes on our Special Offers page for up to 38% off.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-6 py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] whitespace-nowrap cursor-pointer"
          >
            View Offers
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
