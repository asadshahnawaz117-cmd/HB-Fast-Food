import { useState } from 'react';
import { ArrowRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import type { PageRoute } from '../types';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { InstallAppButton } from './InstallAppButton';
import { ScrollReveal } from './ScrollReveal';
import { speakSignInInstructions } from '../utils/voiceSearch';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { shopSettings } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#0C0805] text-[#F5EDE2] border-t border-[#FFC107]/20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <ScrollReveal variant="rise">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="mb-4 block cursor-pointer"
            >
              <BrandLogo size="md" />
            </button>
            <p className="font-display italic text-[#FFC107] text-lg mb-2">
              Fast Food &amp; Ice Bar
            </p>
            <p className="text-sm text-[#C7B7A5] leading-relaxed max-w-xs">
              Serving handcrafted burgers, creamy chicken shawarma, charcoal BBQ tikka, crispy zinger, cream chaat, fruit chaat, and ice cream milkshakes fresh in Faisalabad.
            </p>
            <div className="mt-4">
              <InstallAppButton variant="full" />
            </div>
          </div>

          {/* Explore Pages */}
          <div>
            <h3 className="text-sm font-bold text-[#FFC107] uppercase tracking-wider mb-4">
              Explore Pages
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9CCBC]">
              {(
                [
                  ['home', 'Home'],
                  ['menu', 'Our Menu'],
                  ['combos', 'Combo Deals'],
                  ['offers', 'Special Offers'],
                  ['order', 'Order Online'],
                ] as [PageRoute, string][]
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="inline-flex items-center hover:text-[#FFC107] hover:translate-x-1 transition-all duration-200 cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Info */}
          <div>
            <h3 className="text-sm font-bold text-[#FFC107] uppercase tracking-wider mb-4">
              Information
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9CCBC]">
              {(
                [
                  ['about', 'About Us'],
                  ['blog', 'Food Blog'],
                  ['contact', 'Contact Us'],
                  ['customer', 'Customer'],
                  ['login', 'Sign In'],
                ] as [PageRoute, string][]
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => {
                      if (route === 'login') speakSignInInstructions();
                      onNavigate(route);
                    }}
                    className="inline-flex items-center hover:text-[#FFC107] hover:translate-x-1 transition-all duration-200 cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 text-xs text-[#C7B7A5]">
              <a href={shopSettings.phoneHref} className="flex items-center gap-2 hover:text-[#FFC107] transition-colors">
                <Phone className="h-3.5 w-3.5 text-[#FFC107] shrink-0" />
                <span className="tabular-nums">{shopSettings.phoneDisplay}</span>
              </a>
              <a href={shopSettings.emailHref} className="flex items-center gap-2 hover:text-[#FFC107] transition-colors">
                <Mail className="h-3.5 w-3.5 text-[#FFC107] shrink-0" />
                <span className="truncate">{shopSettings.email}</span>
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#FFC107] shrink-0" />
                <span>{shopSettings.location}</span>
              </p>
            </div>
          </div>

          {/* Newsletter & Hours */}
          <div>
            <h3 className="text-sm font-bold text-[#FFC107] uppercase tracking-wider mb-4">
              Get Hot Deals
            </h3>
            <p className="text-sm text-[#C7B7A5] mb-3">
              Join our mailing list for weekly burger, shawarma, and Ice Bar discounts.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl bg-[#1D3520] border border-[#2E7D32]/50 px-3.5 py-2.5 text-xs font-semibold text-[#C8F7C5]">
                <Check className="h-4 w-4 shrink-0" />
                <span>Subscribed! Use code HB15 at checkout.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-center gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="h-10 min-w-0 flex-1 rounded-full bg-[#1C140D] border border-[#FFC107]/30 px-4 text-xs text-[#FAF5EE] placeholder:text-[#9D8B77] focus:border-[#FFC107] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="btn-shimmer flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFC107] text-[#1A120A] hover:bg-[#F5B000] hover:scale-105 transition-all cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            <div className="mt-5 text-xs text-[#C7B7A5] space-y-1">
              <p className="font-semibold text-[#FAF5EE]">Delivery Hours</p>
              <p>{shopSettings.hoursSummary}</p>
            </div>
          </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A89682]">
          <p>© {new Date().getFullYear()} HB Fast Food &amp; Ice Bar. All rights reserved.</p>
          <p>Fresh · Tasty · Always</p>
        </div>
      </div>
    </footer>
  );
}
