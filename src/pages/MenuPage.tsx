import { useMemo } from 'react';
import {
  ArrowRight,
  Coffee,
  Flame,
  IceCream,
  Layers,
  Sandwich,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { ASSETS, MENU_CATEGORIES } from '../data/storeData';
import type { MenuCategory, MenuItem, PageRoute } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';

interface MenuPageProps {
  activeCategory: MenuCategory;
  onCategoryChange: (cat: MenuCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onAddToCart: (item: MenuItem) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenDetail: (item: MenuItem) => void;
  onNavigate: (page: PageRoute) => void;
}

const CATEGORY_ICONS: Record<MenuCategory, typeof Utensils> = {
  'All Items': Layers,
  Burgers: Utensils,
  Shawarma: Sandwich,
  'BBQ & Snacks': Flame,
  'Ice Bar & Shakes': Coffee,
  'Chaat & Desserts': IceCream,
  Combos: Sparkles,
};

export function MenuPage({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onAddToCart,
  favorites,
  onToggleFavorite,
  onOpenDetail,
  onNavigate,
}: MenuPageProps) {
  const { menuItems } = useStore();
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const catMatch = activeCategory === 'All Items' || item.category === activeCategory;
      const queryMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [menuItems, activeCategory, searchQuery]);

  const specialCombo = menuItems.find((i) => i.id === 'special-combo-deal');

  return (
    <div className="bg-[#FAF5EE] min-h-[75vh]">
      {/* Dark Menu Hero with real shawarma photo */}
      <section className="relative overflow-hidden bg-[#0C0805]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.shawarmaPlatter}
            alt="Fresh grilled chicken shawarma platter at HB Fast Food & Ice Bar"
            objectPosition="72% 48%"
            className="h-full w-full object-cover animate-hero-zoom opacity-65"
          />
          <div className="hero-vignette absolute inset-0" />
        </div>
        <Ambient3DBackdrop />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="animate-hero-rise hero-delay-1 font-display italic text-2xl sm:text-3xl text-[#FAF5EE] font-semibold">
            Our Delicious
          </p>
          <h1 className="animate-hero-rise hero-delay-2 font-display italic text-5xl sm:text-6xl font-extrabold text-gold-shimmer leading-tight">
            Menu
          </h1>
          <p className="animate-hero-rise hero-delay-3 mt-2 text-sm sm:text-base text-[#EAE0D0] max-w-md font-medium">
            Freshly grilled burgers, creamy chicken shawarma, live charcoal BBQ tikka, crispy zinger, cream chaat, fruit chaat, and thick Ice Bar shakes.
          </p>
        </div>
      </section>

      {/* Main Content: Sidebar + 3-Col Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-7 items-start">
          {/* Categories Sidebar */}
          <aside className="w-full lg:w-64 shrink-0 rounded-2xl bg-white border border-[#E7DAC6] p-4 shadow-sm lg:sticky lg:top-[84px]">
            <h2 className="text-base font-extrabold text-[#1A120A] px-2 pb-3 border-b border-[#EFE5D5]">
              Categories
            </h2>

            <div className="mt-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {MENU_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat];
                const active = activeCategory === cat;
                const count =
                  cat === 'All Items'
                    ? menuItems.length
                    : menuItems.filter((i) => i.category === cat).length;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onCategoryChange(cat)}
                    className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FFC107] text-[#1A120A] shadow-sm'
                        : 'text-[#4A3B2D] hover:bg-[#F5EDE2]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      {cat}
                    </span>
                    <span
                      className={`text-xs tabular-nums ${
                        active ? 'text-[#1A120A]/80 font-bold' : 'text-[#8C7A68]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Inline search filter inside sidebar on desktop */}
            <div className="mt-4 pt-4 border-t border-[#EFE5D5] relative hidden lg:block">
              <Search className="h-4 w-4 text-[#8A7764] absolute left-3 top-[27px]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter menu..."
                className="h-10 w-full rounded-xl bg-[#FAF5EE] border border-[#E0D2BC] pl-9 pr-3 text-xs text-[#1A120A] focus:border-[#FFC107] focus:outline-none"
              />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1 w-full">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A120A]">
                  {activeCategory}
                </h2>
                <p className="text-xs text-[#6B5C4D] mt-0.5 tabular-nums">
                  Showing {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
                  {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}
                </p>
              </div>
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="rounded-full bg-[#EDE3D4] px-3.5 py-1.5 text-xs font-bold text-[#1A120A] hover:bg-[#E2D4BF] cursor-pointer"
                >
                  Clear Search
                </button>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-[#E7DAC6] bg-white px-6 py-16 text-center">
                <h3 className="text-lg font-bold text-[#1A120A]">No dishes match your search</h3>
                <p className="mt-1 text-sm text-[#6B5C4D]">
                  Try clearing your filter or switching back to All Items.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onCategoryChange('All Items');
                    onSearchChange('');
                  }}
                  className="mt-5 rounded-full bg-[#FFC107] px-5 py-2.5 text-sm font-bold text-[#1A120A] hover:bg-[#F5B000] cursor-pointer"
                >
                  Reset Menu
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
                {filteredItems.map((item, idx) => (
                  <ScrollReveal
                    key={`${activeCategory}-${item.id}`}
                    variant="scale-pop"
                    delayMs={Math.min(idx * 45, 320)}
                    className="h-full"
                  >
                    <ProductCard
                      item={item}
                      isFavorite={favorites.includes(item.id)}
                      onToggleFavorite={onToggleFavorite}
                      onAddToCart={onAddToCart}
                      onOpenDetail={onOpenDetail}
                    />
                  </ScrollReveal>
                ))}
              </div>
            )}

            {/* Special Combo Deal Banner with Aurora Sweep */}
            <ScrollReveal variant="tilt-in" className="mt-10">
              <div className="relative overflow-hidden rounded-2xl bg-[#0C0805] border border-[#FFC107]/35 shadow-xl">
                <div
                  aria-hidden="true"
                  className="animate-aurora-sweep pointer-events-none absolute -inset-y-16 left-1/4 w-80 rounded-full bg-gradient-to-r from-[#D62018]/25 via-[#FFC107]/25 to-transparent blur-3xl"
                />
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 sm:p-8 relative z-10">
                  <div className="z-10">
                    <h3 className="font-display italic text-2xl sm:text-3xl font-extrabold text-gold-shimmer">
                      Special Combo Deal
                    </h3>
                    <p className="mt-1 text-sm sm:text-base font-medium text-[#FAF5EE]">
                      Burger + Fries + Drink
                    </p>
                  </div>

                  <div className="hidden md:block h-24 w-48 overflow-hidden rounded-xl border border-white/10">
                    <SafeImage
                      src={ASSETS.burgerFeast}
                      alt="Special combo burger fries and drink"
                      objectPosition="72% 58%"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="z-10 flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs text-[#E8D9C5] block">Only</span>
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#FFC107] tabular-nums">
                        $9.99
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (specialCombo) onAddToCart(specialCombo);
                        onNavigate('order');
                      }}
                      className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-5 py-2.5 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] whitespace-nowrap transition-colors cursor-pointer"
                    >
                      Order Now
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
