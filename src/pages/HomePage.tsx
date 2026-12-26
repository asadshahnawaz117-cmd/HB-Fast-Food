import { useMemo, useState } from 'react';
import { ArrowRight, Leaf, ShieldCheck, ShoppingBag, Truck, UtensilsCrossed } from 'lucide-react';
import { ASSETS, HOME_CATEGORIES, SHOP_GALLERY } from '../data/storeData';
import type { MenuCategory, MenuItem, PageRoute } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { FoodMarquee } from '../components/FoodMarquee';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';
import { HeroEmbers } from '../components/HeroEmbers';
import { Hero3DStage } from '../components/Hero3DStage';
import { MagneticButton } from '../components/MagneticButton';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { speakSignInInstructions } from '../utils/voiceSearch';

interface HomePageProps {
  onNavigate: (page: PageRoute, category?: MenuCategory) => void;
  onAddToCart: (item: MenuItem) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenDetail: (item: MenuItem) => void;
}

const FEATURES = [
  {
    icon: Leaf,
    title: 'Fresh Ingredients',
    subtitle: 'Always Fresh',
    accent: 'text-[#2F855A] bg-[#E8F5E9]',
  },
  {
    icon: ShieldCheck,
    title: 'Hygienic & Safe',
    subtitle: '100% Quality',
    accent: 'text-[#D97706] bg-[#FEF3C7]',
  },
  {
    icon: Truck,
    title: 'Free Home Delivery',
    subtitle: 'Hot & On Time',
    accent: 'text-[#2B6CB0] bg-[#EBF8FF]',
  },
  {
    icon: ShoppingBag,
    title: 'Easy Online Ordering',
    subtitle: 'Just a Click Away',
    accent: 'text-[#C53030] bg-[#FEE2E2]',
  },
];

export function HomePage({
  onNavigate,
  onAddToCart,
  favorites,
  onToggleFavorite,
  onOpenDetail,
}: HomePageProps) {
  const { menuItems } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<Exclude<MenuCategory, 'Combos'>>('All Items');

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'All Items') {
      return menuItems.filter((m) => m.isSignature);
    }
    return menuItems.filter((m) => m.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  return (
    <div className="bg-[#FAF5EE]">
      {/* Hero Banner with 3D Ambient Canvas + Interactive 3D Food Showcase Stage */}
      <section className="relative overflow-hidden bg-[#0C0805]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.burgerFeast}
            alt="HB Fast Food & Ice Bar gourmet cheeseburger, golden fries, and chilled cola"
            objectPosition="72% 55%"
            className="h-full w-full object-cover animate-hero-zoom opacity-45"
          />
          <div className="hero-vignette absolute inset-0" />
        </div>

        {/* Real 3D Depth-Projected Golden Orbital Particle Field + Rising Embers */}
        <Ambient3DBackdrop />
        <HeroEmbers />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-6">
            {/* Left Copy Column */}
            <div className="lg:col-span-6">
              <p className="animate-hero-rise hero-delay-1 font-display italic text-2xl sm:text-3xl text-[#FAF5EE] font-semibold tracking-tight">
                Welcome to
              </p>
              <h1 className="animate-hero-rise hero-delay-2 font-display italic text-[34px] sm:text-5xl lg:text-6xl font-extrabold text-gold-shimmer leading-[1.08] tracking-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)] text-balance">
                HB Fast Food &amp; Ice Bar
              </h1>
              <p className="animate-hero-rise hero-delay-3 mt-3 text-sm sm:text-base text-[#E8D9C5] max-w-lg leading-relaxed">
                Faisalabad&apos;s fresh spot for flame-grilled burgers, creamy chicken shawarma, live charcoal BBQ tikka, crispy zinger, royal cream chaat, fruit chaat, and thick ice cream shakes.
              </p>

              <div className="animate-hero-rise hero-delay-3 mt-4 inline-flex items-center gap-2 rounded-sm gold-brush-underline px-4 py-1 text-sm font-extrabold text-[#1A120A] shadow-md">
                <span>Burgers</span>
                <span aria-hidden="true">·</span>
                <span>Shawarma</span>
                <span aria-hidden="true">·</span>
                <span>BBQ</span>
                <span aria-hidden="true">·</span>
                <span>Ice Bar</span>
              </div>

              <div className="animate-hero-rise hero-delay-4 mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton
                  onClick={() => onNavigate('order')}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-6 py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-95 transition-colors shadow-[0_10px_28px_rgba(255,193,7,0.35)] whitespace-nowrap cursor-pointer"
                >
                  Order Online
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
                <MagneticButton
                  onClick={() => onNavigate('menu')}
                  strength={0.22}
                  className="inline-flex items-center gap-2 rounded-full border border-[#FAF5EE]/40 bg-black/45 px-6 py-3 text-sm font-bold text-[#FAF5EE] hover:border-[#FFC107] hover:text-[#FFC107] backdrop-blur-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <UtensilsCrossed className="h-4 w-4" />
                  View Menu
                </MagneticButton>
              </div>
            </div>

            {/* Right Interactive 3D Food Showcase Column */}
            <div className="lg:col-span-6">
              <Hero3DStage onSelectItem={onOpenDetail} />
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Trust / Service Strip */}
      <ScrollReveal variant="tilt-in" className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE0D0] rounded-2xl bg-white shadow-xl border border-[#E7DAC6] overflow-hidden">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="group flex items-center gap-3.5 px-5 py-4 hover:bg-[#FAF5EE] transition-colors"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${feat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#1A120A] truncate">{feat.title}</h2>
                  <p className="text-xs text-[#6B5C4D] truncate">{feat.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollReveal>

      {/* Dual-Direction Kinetic Specialty Marquee */}
      <div className="mt-10">
        <FoodMarquee dualRow />
      </div>

      {/* Signature Most Loved Items */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <ScrollReveal variant="blur-in" className="text-center">
          <div className="flex items-center justify-center gap-3 mb-1">
            <span className="h-px w-10 bg-[#D62018]/60" />
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D62018]">
              Our Signature
            </span>
            <span className="h-px w-10 bg-[#D62018]/60" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A120A] text-balance">
            Most Loved Items
          </h2>

          {/* Interactive category filter buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {HOME_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const label = cat === 'All Items' ? 'All' : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#FFC107] text-[#1A120A] shadow-[0_6px_18px_rgba(255,193,7,0.35)] scale-105'
                      : 'bg-[#EDE3D4] text-[#4A3B2D] hover:bg-[#E2D4BF] hover:-translate-y-0.5'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 items-stretch">
          {visibleItems.map((item, idx) => (
            <ScrollReveal
              key={`${selectedCategory}-${item.id}`}
              variant="scale-pop"
              delayMs={idx * 65}
              className="h-full"
            >
              <ProductCard
                item={item}
                compact
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
                onAddToCart={onAddToCart}
                onOpenDetail={onOpenDetail}
              />
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal variant="rise" className="mt-10 text-center">
          <MagneticButton
            onClick={() => onNavigate('menu', selectedCategory)}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#1A120A] px-7 py-3 text-sm font-bold text-[#FFC107] hover:bg-[#2F2114] transition-colors shadow-lg cursor-pointer"
          >
            Explore Full Menu
            <ArrowRight className="h-4 w-4" />
          </MagneticButton>
        </ScrollReveal>
      </section>

      {/* Real Shop Highlights Gallery strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-14">
        <ScrollReveal variant="slide-left" className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#C27803]">
              Real Photos · Faisalabad
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A]">
              Fresh From HB Fast Food &amp; Ice Bar
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="text-sm font-bold text-[#1A120A] hover:text-[#C27803] inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            Visit Our Story
            <ArrowRight className="h-4 w-4" />
          </button>
        </ScrollReveal>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {SHOP_GALLERY.map((photo, idx) => (
            <ScrollReveal key={photo.label} variant="tilt-in" delayMs={idx * 60}>
              <div className="group relative aspect-square overflow-hidden rounded-2xl bg-[#1A120A] shadow-sm border border-[#E7DAC6] hover:border-[#FFC107] hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <SafeImage
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 pb-2 pt-6">
                  <p className="text-[11px] font-bold text-white truncate">{photo.label}</p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* All Pages Quick Directory so every page shows on Home */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-14">
        <ScrollReveal variant="blur-in" className="mb-6 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#C27803]">
            Complete Website
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A]">
            Explore All Pages
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 items-stretch">
          {(
            [
              { route: 'menu', title: 'Menu', desc: 'Burgers, Shawarma, BBQ & Shakes', img: ASSETS.shawarmaLoaded },
              { route: 'combos', title: 'Combos', desc: 'Value bundles & family feasts', img: ASSETS.burgerFeast },
              { route: 'offers', title: 'Offers', desc: 'Up to 38% off promo deals', img: ASSETS.shawarmaPlatter },
              { route: 'about', title: 'About Us', desc: 'Our Faisalabad shop & story', img: ASSETS.shopFront },
              { route: 'blog', title: 'Blog', desc: 'Food tips, recipes & highlights', img: ASSETS.creamChaat },
              { route: 'contact', title: 'Contact', desc: '03044930444 & daily routine', img: ASSETS.shopSign },
              { route: 'order', title: 'Order Online', desc: 'Fast checkout & delivery', img: ASSETS.bbqTikkaGrill },
              { route: 'login', title: 'Sign In', desc: 'Pull-string lamp & account', img: ASSETS.mangoShake },
              { route: 'customer', title: 'Customer', desc: 'See sign-ins & visits', img: ASSETS.shopFront },
            ] as { route: PageRoute; title: string; desc: string; img: string }[]
          ).map((page, idx) => (
            <ScrollReveal key={page.route} delayMs={idx * 45} className="h-full">
              <button
                type="button"
                onClick={() => {
                  if (page.route === 'login') speakSignInInstructions();
                  onNavigate(page.route);
                }}
                className="card-animated-border group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E7DAC6] bg-white text-left shadow-sm hover:border-[#FFC107] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <div className="relative h-28 w-full shrink-0 overflow-hidden bg-[#1A120A]">
                  <SafeImage
                    src={page.img}
                    alt={page.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1A120A] group-hover:text-[#B45309]">
                      {page.title}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C27803] shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-1 text-xs text-[#6B5C4D] line-clamp-1">{page.desc}</p>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Secondary Promo Strip with Animated Aurora Sweep */}
      <ScrollReveal variant="scale-pop" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="group relative overflow-hidden rounded-3xl bg-[#0E0906] border border-[#FFC107]/35 shadow-2xl">
          {/* Smooth ambient golden aurora glow sweep */}
          <div
            aria-hidden="true"
            className="animate-aurora-sweep pointer-events-none absolute -inset-y-20 left-1/4 w-96 rounded-full bg-gradient-to-r from-[#D62018]/25 via-[#FFC107]/25 to-transparent blur-3xl"
          />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 items-center">
            <div className="p-8 sm:p-10 lg:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFC107]">
                Special Combo Deal
              </p>
              <h2 className="mt-2 font-display italic text-3xl sm:text-4xl font-extrabold text-white text-balance">
                Burger + Fries + Drink
              </h2>
              <p className="mt-2 text-sm text-[#D6C7B6] max-w-md">
                Grab our signature burger combo or creamy chicken shawarma meal freshly prepared and delivered hot to your doorstep.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-xs text-[#C7B7A5] block">Only</span>
                  <AnimatedCounter
                    value={9.99}
                    decimals={2}
                    prefix="$"
                    className="text-3xl font-extrabold text-[#FFC107]"
                  />
                </div>
                <MagneticButton
                  onClick={() => onNavigate('combos')}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-6 py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors shadow-[0_8px_24px_rgba(255,193,7,0.3)] cursor-pointer"
                >
                  See All Combos
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>

            <div className="relative h-60 lg:h-72 overflow-hidden">
              <SafeImage
                src={ASSETS.shawarmaTrio}
                alt="Fresh chicken shawarma wraps with garlic dip"
                objectPosition="50% 50%"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0906] via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
