import { useRef } from 'react';
import { ArrowRight, Award, CheckCircle2, Clock, HeartHandshake, ShieldCheck } from 'lucide-react';
import { ASSETS, SHOP_GALLERY, VALUES_LIST, WHY_CHOOSE_POINTS } from '../data/storeData';
import type { PageRoute } from '../types';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const VALUE_ICONS = {
  award: Award,
  clock: Clock,
  heart: HeartHandshake,
  shield: ShieldCheck,
};

const VALUE_COLORS = {
  award: 'bg-[#FEF3C7] text-[#C27803]',
  clock: 'bg-[#FFEDD5] text-[#C2410C]',
  heart: 'bg-[#FCE7F3] text-[#BE185D]',
  shield: 'bg-[#DCFCE7] text-[#15803D]',
};

export function AboutPage({ onNavigate }: AboutPageProps) {
  const storyRef = useRef<HTMLElement>(null);

  return (
    <div className="bg-[#FAF5EE] min-h-[75vh]">
      {/* Dark About Hero with real HB Fast Food & Ice Bar Chef/Shop feel */}
      <section className="relative overflow-hidden bg-[#0C0805]">
        <Ambient3DBackdrop />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 py-12 lg:py-0">
            <div className="lg:col-span-6 lg:py-20 z-10">
              <h1 className="animate-hero-rise hero-delay-1 font-display italic text-5xl sm:text-6xl font-extrabold text-gold-shimmer leading-tight">
                About Us
              </h1>
              <p className="animate-hero-rise hero-delay-2 mt-2 font-display italic text-xl sm:text-2xl text-[#FAF5EE] font-semibold">
                HB Fast Food &amp; Ice Bar
              </p>
              <p className="animate-hero-rise hero-delay-3 mt-4 text-sm sm:text-base text-[#DED2C2] leading-relaxed max-w-lg">
                At HB Fast Food &amp; Ice Bar, we bring Faisalabad&apos;s favorite street-food flavors together under one roof — juicy burgers, creamy chicken shawarma, live charcoal BBQ tikka, crispy zinger, royal cream chaat, fresh fruit chaat, and ice cream milkshakes made fresh daily.
              </p>

              <div className="animate-hero-rise hero-delay-4 mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => storyRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-6 py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors cursor-pointer"
                >
                  Our Story
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-[#FAF5EE] hover:border-[#FFC107] hover:text-[#FFC107] transition-colors cursor-pointer"
                >
                  Explore Menu
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative h-80 sm:h-96 lg:h-[430px] overflow-hidden rounded-2xl lg:rounded-none">
              <SafeImage
                src={ASSETS.chefPortrait}
                alt="Head Chef at HB Fast Food & Ice Bar kitchen"
                objectPosition="75% 18%"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0C0805] via-[#0C0805]/20 to-transparent lg:block hidden" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0C0805] to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Our Values Card Strip */}
      <section ref={storyRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <ScrollReveal variant="tilt-in">
          <div className="rounded-3xl bg-white border border-[#E7DAC6] shadow-xl px-6 py-8 sm:px-10">
            <h2 className="text-center font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A]">
              Our Values
            </h2>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 lg:divide-x divide-[#EFE5D5]">
              {VALUES_LIST.map((val) => {
                const Icon = VALUE_ICONS[val.icon];
                return (
                  <div
                    key={val.title}
                    className="group flex flex-col items-center text-center pt-5 first:pt-0 sm:pt-0 lg:px-4"
                  >
                    <div
                      className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${VALUE_COLORS[val.icon]}`}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#1A120A]">{val.title}</h3>
                    <p className="text-xs font-semibold text-[#C27803] mt-0.5">{val.subtitle}</p>
                    <p className="mt-2 text-xs text-[#6B5C4D] leading-relaxed max-w-[210px]">
                      {val.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Why Choose HB Fast Food & Ice Bar? + Real Storefront Photo */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch gap-8">
          <ScrollReveal variant="slide-left" className="h-full">
            <div className="flex h-full flex-col justify-center rounded-3xl bg-white border border-[#E7DAC6] p-7 sm:p-10 shadow-sm">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A120A]">
                Why Choose HB Fast Food &amp; Ice Bar?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#6B5C4D] leading-relaxed">
                Known locally as <strong>HB Fast Food &amp; Ice Bar</strong> in Faisalabad, our shop is built on honest portions, live charcoal aroma, freshly blended shakes, and fast doorstep delivery.
              </p>

              <ul className="mt-6 space-y-3.5">
                {WHY_CHOOSE_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#E89611] shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-[15px] font-semibold text-[#1A120A]">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#EFE5D5] pt-6">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
                    4.9/5
                  </p>
                  <p className="text-xs text-[#6B5C4D]">Guest Rating</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
                    Free
                  </p>
                  <p className="text-xs text-[#6B5C4D]">Home Delivery</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
                    Daily
                  </p>
                  <p className="text-xs text-[#6B5C4D]">Fresh Grill &amp; Bar</p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slide-right" className="h-full">
            <div className="group relative h-full min-h-[340px] lg:min-h-full overflow-hidden rounded-3xl bg-[#140E09] shadow-lg">
              <SafeImage
                src={ASSETS.shopFront}
                alt="HB Fast Food & Ice Bar storefront in Faisalabad"
                objectPosition="50% 42%"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="font-display italic text-2xl font-bold text-[#FFC107]">
                  Visit Our Faisalabad Shop
                </p>
                <p className="mt-1 text-sm text-[#FAF5EE]/90">
                  HB Fast Food &amp; Ice Bar · Open Mon–Sat 2–11:30 PM &amp; Sun 3–11:30 PM for burgers, shawarma, BBQ, chaat, and fresh milkshakes.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Real Shop Photo Gallery */}
        <div className="mt-12">
          <ScrollReveal variant="blur-in">
            <h3 className="font-display text-2xl font-extrabold text-[#1A120A] mb-5">
              Inside HB Fast Food &amp; Ice Bar
            </h3>
          </ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {SHOP_GALLERY.map((photo, idx) => (
              <ScrollReveal key={photo.label} variant="scale-pop" delayMs={idx * 60}>
                <div className="card-animated-border group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E7DAC6] bg-[#1A120A] shadow-sm hover:-translate-y-1 transition-all duration-300">
                  <SafeImage
                    src={photo.src}
                    alt={photo.alt}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 pb-3 pt-8">
                    <p className="text-sm font-bold text-white">{photo.label}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
