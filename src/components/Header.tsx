import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Mic, MicOff, Moon, Search, ShoppingCart, Sun, User, X } from 'lucide-react';
import type { MenuCategory, MenuItem, PageRoute, UserProfile } from '../types';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { InstallAppButton } from './InstallAppButton';
import { SafeImage } from './SafeImage';
import { SearchHologramOverlay, type HologramMode } from './SearchHologramOverlay';
import {
  createSpeechRecognition,
  resolveVoiceCommand,
  speakAssistantGreeting,
  speakSignInInstructions,
  speakTypedSearch,
  speakUrduHelp,
} from '../utils/voiceSearch';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, category?: MenuCategory) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onOpenItem?: (item: MenuItem) => void;
  user: UserProfile | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'combos', label: 'Combos' },
  { id: 'offers', label: 'Offers' },
  { id: 'about', label: 'About Us' },
  { id: 'blog', label: 'Blog' },
  { id: 'contact', label: 'Contact' },
  { id: 'customer', label: 'Customer' },
];

const POPULAR_SEARCHES = [
  'Classic Cheese Burger',
  'Special Chicken Shawarma',
  'Charcoal BBQ Tikka',
  'Mango Ice Cream Shake',
  'Special Cream Chaat',
  'Crispy Fried Chicken',
  'Combos',
  'Offers',
];

export function Header({
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenItem,
  user,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const { menuItems, shopSettings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hologramMode, setHologramMode] = useState<HologramMode | null>(null);
  const [hologramQuery, setHologramQuery] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<ReturnType<typeof createSpeechRecognition>>(null);
  const timerRef = useRef<number | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const clearHologramTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPage]);

  useEffect(() => {
    if (searchOpen && !hologramMode) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    } else if (!searchOpen) {
      recognitionRef.current?.stop();
      setListening(false);
    }
  }, [searchOpen, hologramMode]);

  useEffect(() => {
    return () => {
      clearHologramTimer();
      recognitionRef.current?.stop();
    };
  }, []);

  const liveMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return menuItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [menuItems, searchQuery]);

  const finishHologramNow = () => {
    clearHologramTimer();
    const currentMode = hologramMode;
    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    setHologramMode(null);

    if (currentMode === 'greeting') {
      setSearchOpen(true);
      window.setTimeout(() => searchInputRef.current?.focus(), 80);
    } else if (action) {
      action();
    }
  };

  const runHologramSearch = (rawQuery: string, exactItem?: MenuItem) => {
    const clean = rawQuery.trim();
    if (!clean) {
      speakAssistantGreeting();
      return;
    }

    recognitionRef.current?.stop();
    setListening(false);
    setSearchOpen(false);
    setMobileOpen(false);
    onSearchChange(clean);

    const matchedItem =
      exactItem ??
      menuItems.find((m) => m.name.toLowerCase() === clean.toLowerCase()) ??
      (menuItems.filter((m) => m.name.toLowerCase().includes(clean.toLowerCase())).length === 1
        ? menuItems.find((m) => m.name.toLowerCase().includes(clean.toLowerCase()))
        : undefined);

    setHologramQuery(clean);
    setHologramMode('searching');
    speakTypedSearch(clean);

    const executeNavigation = () => {
      if (matchedItem && onOpenItem) {
        onOpenItem(matchedItem);
        return;
      }
      const resolved = resolveVoiceCommand(clean);
      if (resolved.page) {
        onSearchChange(resolved.searchQuery ?? '');
        onNavigate(resolved.page, resolved.category);
      } else {
        onSearchSubmit(clean);
      }
    };

    pendingActionRef.current = executeNavigation;
    clearHologramTimer();
    timerRef.current = window.setTimeout(() => {
      pendingActionRef.current = null;
      setHologramMode(null);
      executeNavigation();
    }, 1850);
  };

  const handleLinkClick = (page: PageRoute) => {
    clearHologramTimer();
    pendingActionRef.current = null;
    setHologramMode(null);
    setMobileOpen(false);
    setSearchOpen(false);
    if (page === 'login' && !user) {
      speakSignInInstructions();
    }
    onNavigate(page);
  };

  const handleOpenSearch = () => {
    setMobileOpen(false);
    if (searchOpen) {
      handleCloseSearch();
      return;
    }

    // Show holographic greeting card & speak "HB Fast Food ki website mein aap ka welcome hai!"
    setHologramQuery('');
    setHologramMode('greeting');
    pendingActionRef.current = null;
    speakAssistantGreeting();

    clearHologramTimer();
    timerRef.current = window.setTimeout(() => {
      setHologramMode(null);
      setSearchOpen(true);
      window.setTimeout(() => searchInputRef.current?.focus(), 80);
    }, 2450);
  };

  const handleCloseSearch = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setSearchOpen(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runHologramSearch(searchQuery);
  };

  const handleToggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const rec = createSpeechRecognition();
    if (!rec) {
      speakUrduHelp(
        'اس براؤزر میں وائس مائیک دستیاب نہیں ہے۔',
        'Is browser mein voice mic available nahi hai.'
      );
      return;
    }

    recognitionRef.current = rec;
    setListening(true);

    let finalTranscript = '';

    rec.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i += 1) {
        text += event.results[i][0].transcript;
      }
      finalTranscript = text.trim();
      onSearchChange(finalTranscript);
    };

    rec.onerror = () => {
      setListening(false);
      speakUrduHelp('دوبارہ کوشش کریں۔', 'Dobara koshish karein.');
    };

    rec.onend = () => {
      setListening(false);
      if (finalTranscript) {
        runHologramSearch(finalTranscript);
      }
    };

    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#0C0805]/95 backdrop-blur-md border-b border-[#FFC107]/20">
        {shopSettings.announcement.trim() && (
          <div className="bg-[#FFC107] px-3 py-1.5 text-center text-[11px] sm:text-xs font-extrabold text-[#1A120A]">
            {shopSettings.announcement}
          </div>
        )}
        {/* Top scroll progress indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-full origin-left bg-gradient-to-r from-[#D62018] via-[#FFC107] to-[#FFE082] shadow-[0_0_12px_rgba(255,193,7,0.8)] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />

        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 xl:gap-3 px-3 sm:px-6 lg:px-8 h-[60px] sm:h-[68px]">
          {/* Left: HB Fast Food & Ice Bar Brand Logo */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex min-w-0 items-center shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] rounded cursor-pointer"
            aria-label="HB Fast Food & Ice Bar Home"
          >
            <BrandLogo size="md" compactMobile />
          </button>

          {/* Center: Separate Page Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  className={`px-1.5 xl:px-2.5 py-1.5 rounded-full text-[11.5px] xl:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#FFC107] text-[#1A120A] shadow-[0_0_16px_rgba(255,193,7,0.35)]'
                      : 'nav-link-glide text-[#F5EDE2]/85 hover:text-[#FFC107]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Action Buttons (cleanly spaced so nothing clips on mobile) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Round Circular Search Button triggering holographic greeting + voice search */}
            <button
              type="button"
              onClick={handleOpenSearch}
              aria-label="Open voice search"
              title="Search & Urdu Voice Assistant"
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 hover:scale-105 cursor-pointer ${
                searchOpen || hologramMode
                  ? 'border-[#FFC107] bg-[#FFC107] text-[#1A120A] shadow-[0_0_16px_rgba(255,193,7,0.5)]'
                  : 'border-[#FFC107]/45 bg-[#1C140D] text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A]'
              }`}
            >
              {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>

            {/* Sun / Moon Light & Dark Theme Toggle Button (desktop/tablet top bar; mobile sits in slim quick bar below) */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode (Sun)' : 'Switch to dark mode (Moon)'}
              title={theme === 'dark' ? 'Light Mode (Suraj)' : 'Dark Mode (Chand)'}
              className={`hidden sm:flex relative h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 hover:scale-105 cursor-pointer ${
                theme === 'dark'
                  ? 'border-[#FFC107] bg-[#FFC107]/20 text-[#FFD54F] shadow-[0_0_16px_rgba(255,193,7,0.4)]'
                  : 'border-sky-300/45 bg-[#1C140D] text-sky-200 hover:border-[#FFC107] hover:text-[#FFC107]'
              }`}
            >
              {theme === 'dark' ? (
                <Sun key="sun" className="h-4 w-4 animate-theme-pop" />
              ) : (
                <Moon key="moon" className="h-4 w-4 animate-theme-pop" />
              )}
            </button>

            {/* Installable PWA App Button (tablet/desktop top bar; mobile sits in slim quick bar below) */}
            <InstallAppButton variant="header" className="hidden sm:inline-flex" />

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart (${cartCount} items)`}
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#1C140D] text-[#FAF5EE] hover:border-[#FFC107] hover:text-[#FFC107] hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span
                  key={cartCount}
                  className="animate-badge-pop absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D62018] px-1 text-[10px] font-bold text-white tabular-nums shadow"
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Clear Sign In button placed right beside Order Now */}
            <button
              type="button"
              onClick={() => handleLinkClick('login')}
              aria-label={user ? `Account: ${user.name}` : 'Sign In'}
              className={`inline-flex h-9 w-9 sm:w-auto items-center justify-center gap-1.5 rounded-full border p-0 sm:px-3.5 sm:py-2 text-xs font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                currentPage === 'login' || user
                  ? 'border-[#FFC107] bg-[#FFC107]/15 text-[#FFC107]'
                  : 'border-[#FFC107]/60 bg-[#1C140D] text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A]'
              }`}
            >
              <User className="h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('order')}
              className="btn-shimmer hidden sm:inline-flex items-center justify-center rounded-full bg-[#FFC107] px-3.5 xl:px-4 py-2 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-95 transition-all whitespace-nowrap shrink-0 shadow cursor-pointer"
            >
              Order Now
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setMobileOpen((prev) => !prev);
              }}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#1C140D] text-[#FFC107] cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Slim mobile-only quick strip so Sun/Moon, Install App & Order Now sit cleanly inside any phone width */}
        <div className="flex sm:hidden items-center justify-between gap-2 border-t border-[#FFC107]/15 bg-[#120C07]/95 px-3 py-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold shrink-0 cursor-pointer ${
              theme === 'dark'
                ? 'border-[#FFC107]/60 bg-[#FFC107]/15 text-[#FFD54F]'
                : 'border-sky-300/45 bg-[#1C140D] text-sky-200'
            }`}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <InstallAppButton variant="compact" />
            <button
              type="button"
              onClick={() => handleLinkClick('order')}
              className="inline-flex h-8 items-center justify-center rounded-full bg-[#FFC107] px-3.5 text-[11px] font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              Order Now
            </button>
          </div>
        </div>

        {/* Expanded Search Line Bar + Popular Searches & Live Results Dropdown (matching video) */}
        {searchOpen && (
          <div className="border-t border-[#FFC107]/25 bg-[#120C07] px-4 sm:px-6 lg:px-8 py-3 shadow-2xl animate-page-enter">
            <div className="relative mx-auto max-w-2xl">
              <form
                onSubmit={handleFormSubmit}
                className="flex items-center gap-2 rounded-full bg-white border-2 border-[#1D9E5C]/80 px-3 py-1.5 shadow-[0_6px_28px_rgba(0,0,0,0.45)]"
              >
                <button
                  type="submit"
                  aria-label="Submit search"
                  title="Search"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B5C4D] hover:bg-[#F3ECE1] hover:text-[#1A120A] transition-colors cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                </button>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search burgers, shawarma, BBQ, shakes..."
                  aria-label="Search HB Fast Food & Ice Bar"
                  className="h-9 min-w-0 flex-1 bg-transparent text-sm text-[#1A120A] placeholder:text-[#8A7B6D] focus:outline-none"
                />

                {/* Round Blue-Ring Mic Button */}
                <button
                  type="button"
                  onClick={handleToggleMic}
                  aria-label={listening ? 'Stop voice search' : 'Start Urdu voice search'}
                  title={listening ? 'Listening...' : 'Click to speak'}
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
                    listening
                      ? 'border-[#D62018] bg-[#FEE2E2] text-[#D62018] scale-110 shadow-[0_0_0_4px_rgba(214,32,24,0.22)] animate-pulse'
                      : 'border-[#7DD3FC] bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD]'
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={handleCloseSearch}
                  aria-label="Close search bar"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B5C4D] hover:bg-[#F3ECE1] hover:text-[#1A120A] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              {/* Popular Searches & Live Results Dropdown (matching video 00:06–00:15) */}
              <div className="mt-2.5 overflow-hidden rounded-2xl border border-[#E7DAC6] bg-white text-[#1A120A] shadow-[0_18px_44px_rgba(0,0,0,0.45)]">
                {searchQuery.trim() ? (
                  liveMatches.length > 0 ? (
                    <div className="divide-y divide-[#F0E8DC]">
                      {liveMatches.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => runHologramSearch(item.name, item)}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-[#FAF5EE] transition-colors cursor-pointer"
                        >
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#1A120A]">
                            <SafeImage
                              src={item.image}
                              alt={item.name}
                              objectPosition={item.imagePosition}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-[#1A120A] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#6B5C4D]">{item.category}</p>
                          </div>
                          <span className="text-xs font-extrabold text-[#B45309] tabular-nums shrink-0">
                            ${item.price.toFixed(2)}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => runHologramSearch(searchQuery)}
                        className="flex w-full items-center justify-center gap-1.5 bg-[#FAF5EE] py-2.5 text-xs font-extrabold text-[#15803D] hover:bg-[#EFE6D6] transition-colors cursor-pointer"
                      >
                        View all results for &ldquo;{searchQuery.trim()}&rdquo;
                      </button>
                    </div>
                  ) : (
                    <div className="px-4 py-5 text-center text-xs text-[#6B5C4D]">
                      No exact match yet — press Enter to search &ldquo;{searchQuery.trim()}&rdquo;.
                    </div>
                  )
                ) : (
                  <div className="p-4">
                    <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#6B5C4D]">
                      Popular Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => runHologramSearch(term)}
                          className="rounded-full border border-[#E7DAC6] bg-[#FAF5EE] px-3.5 py-1.5 text-xs font-semibold text-[#1A120A] hover:border-[#FFC107] hover:bg-[#FFC107] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mobile slide-down drawer */}
        {mobileOpen && (
          <div className="animate-page-enter lg:hidden border-t border-[#FFC107]/20 bg-[#120C07] px-4 pb-5 pt-4 shadow-2xl">
            <nav className="grid grid-cols-2 gap-2" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const active = currentPage === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleLinkClick(link.id)}
                    className={`flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#FFC107] text-[#1A120A]'
                        : 'bg-[#1D140C] text-[#FAF5EE] hover:bg-[#2C1F13]'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleLinkClick('login')}
                className={`flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  currentPage === 'login'
                    ? 'bg-[#FFC107] text-[#1A120A]'
                    : 'bg-[#1D140C] text-[#FAF5EE] hover:bg-[#2C1F13]'
                }`}
              >
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </button>
            </nav>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleLinkClick('order')}
                className="w-full rounded-full bg-[#FFC107] py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] cursor-pointer"
              >
                Order Now
              </button>
              <InstallAppButton variant="full" className="w-full py-3" />
            </div>
          </div>
        )}
      </header>

      {/* Holographic Greeting & 3D Rotating Orbital Globe Search Overlay */}
      <SearchHologramOverlay
        mode={hologramMode}
        query={hologramQuery}
        onDismiss={finishHologramNow}
      />
    </>
  );
}
