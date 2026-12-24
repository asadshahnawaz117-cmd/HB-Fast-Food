import { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  Phone,
  ShoppingBag,
  User,
  Volume2,
} from 'lucide-react';
import { ASSETS } from '../data/storeData';
import type { OrderRecord, PageRoute, UserProfile } from '../types';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { speakSignInInstructions, speakUrduHelp } from '../utils/voiceSearch';

interface AuthPageProps {
  user: UserProfile | null;
  onLogin: (profile: UserProfile) => void;
  onLogout: () => void;
  orders: OrderRecord[];
  onNavigate: (page: PageRoute) => void;
}

function speakSignInMessage(name: string) {
  speakUrduHelp(
    `آپ کی ویب سائٹ ${name} کے نام سے سائن ان ہو گئی ہے۔`,
    `Aap ki website ${name} ke naam se sign in ho gayi hai.`
  );
}

export function AuthPage({ user, onLogin, onLogout, orders, onNavigate }: AuthPageProps) {
  const { shopSettings } = useStore();
  const [lampOn, setLampOn] = useState<boolean>(() => Boolean(user));
  const [isPulling, setIsPulling] = useState(false);
  const [pullOffset, setPullOffset] = useState(0);
  const dragStartY = useRef<number | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [justSignedInName, setJustSignedInName] = useState<string>('');

  const triggerLampToggle = () => {
    setIsPulling(true);
    setLampOn((prev) => !prev);
    window.setTimeout(() => setIsPulling(false), 450);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragStartY.current = e.clientY;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartY.current === null) return;
    const delta = Math.max(0, Math.min(44, e.clientY - dragStartY.current));
    setPullOffset(delta);
  };

  const finishPull = (e?: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartY.current === null) return;
    if (e) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    dragStartY.current = null;
    setPullOffset(0);
    triggerLampToggle();
  };

  const handlePointerCancel = () => {
    dragStartY.current = null;
    setPullOffset(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail) return;

    onLogin({
      name: cleanName,
      email: cleanEmail,
      provider: 'email',
    });
    setJustSignedInName(cleanName);
    setLampOn(true);
    speakSignInMessage(cleanName);
  };

  const handleSignOut = () => {
    setJustSignedInName('');
    onLogout();
    setLampOn(true);
  };

  const activeName = user?.name || justSignedInName;
  const lightVisible = lampOn;

  return (
    <section
      className={`relative min-h-[86vh] w-full overflow-hidden transition-colors duration-700 px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex items-center justify-center ${
        lightVisible ? 'bg-[#1A130B]' : 'bg-[#070605]'
      }`}
    >
      {/* Ambient Room Warm Glow when Lamp is ON */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          lightVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 65% 70% at 32% 28%, rgba(255, 193, 7, 0.28) 0%, rgba(232, 150, 17, 0.14) 38%, rgba(12, 8, 5, 0) 75%)',
        }}
      />

      {/* Top instructional caption matching the pull-string video */}
      <div className="pointer-events-none absolute top-6 inset-x-0 text-center z-20 px-4">
        <p
          className={`text-[11px] sm:text-xs font-bold uppercase tracking-[0.26em] transition-colors duration-500 ${
            lightVisible ? 'text-[#FFC107]/85' : 'text-[#D6C7B6]/75'
          }`}
        >
          {user
            ? `Aap ki website ${user.name} ke naam se sign in hai`
            : lampOn
              ? 'Pull the string again to turn light off'
              : 'Pull the string to toggle login'}
        </p>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 items-center gap-10 pt-6">
        {/* LEFT SIDE: Interactive Pull-String Lamp + HB Fast Food & Ice Bar Logo & Burger Image */}
        <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
          {/* Interactive Hanging/Floor Lamp Structure */}
          <div className="relative w-full max-w-md flex flex-col items-center">
            {/* Lamp Shade & Pole */}
            <div className="relative z-20 flex flex-col items-center w-64">
              {/* Top Minimalist Bar Shade (like the video) */}
              <div
                className={`relative h-3.5 w-60 rounded-full transition-all duration-500 ${
                  lightVisible
                    ? 'bg-gradient-to-b from-[#FFE68A] via-[#FFC107] to-[#D98200] shadow-[0_0_32px_rgba(255,193,7,0.85)]'
                    : 'bg-[#2C241B] shadow-none'
                }`}
              />

              {/* Warm Downward Light Cone Beam */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 w-[540px] h-[440px] transition-opacity duration-700 ${
                  lightVisible ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)',
                  background:
                    'linear-gradient(180deg, rgba(255, 204, 64, 0.36) 0%, rgba(255, 193, 7, 0.14) 55%, rgba(255, 193, 7, 0) 100%)',
                }}
              />

              {/* Vertical Stand Stem */}
              <div
                className={`h-10 w-1.5 transition-colors duration-500 ${
                  lightVisible ? 'bg-[#6E5632]' : 'bg-[#241E18]'
                }`}
              />

              {/* Pull String & Glowing Bulb Handle */}
              <div
                className={`absolute top-3 right-12 flex flex-col items-center z-30 ${
                  isPulling ? 'animate-cord-swing' : ''
                }`}
              >
                <button
                  type="button"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishPull}
                  onPointerCancel={handlePointerCancel}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerLampToggle();
                    }
                  }}
                  aria-label={lightVisible ? 'Pull string to turn off light' : 'Pull string to turn on light'}
                  title={lightVisible ? 'Pull to turn light OFF' : 'Pull to turn light ON'}
                  className={`group flex flex-col items-center px-3 pb-2 outline-none focus:outline-none focus-visible:outline-none select-none touch-none cursor-grab active:cursor-grabbing ${
                    isPulling ? 'animate-cord-pull' : ''
                  }`}
                >
                  <span
                    style={{ height: `${68 + pullOffset}px` }}
                    className={`block w-[2px] transition-colors duration-300 ${
                      lightVisible ? 'bg-[#FFE169]' : 'bg-[#8F7C60]'
                    }`}
                  />
                  <span
                    className={`block h-6 w-3.5 rounded-full border transition-all duration-300 ${
                      lightVisible
                        ? 'bg-[#FFF0A6] border-[#FFC107] shadow-[0_0_18px_rgba(255,193,7,0.95)]'
                        : 'bg-[#FFC107]/75 border-[#FFE885] shadow-[0_0_14px_rgba(255,193,7,0.55)] group-hover:bg-[#FFE169]'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* HB Fast Food & Ice Bar Logo GIF + Burger Combo Image (kept as requested!) */}
            <div
              className={`relative z-10 w-full rounded-3xl border p-6 sm:p-7 text-center overflow-hidden transition-all duration-700 ${
                lightVisible
                  ? 'border-[#FFC107]/50 bg-[#140D07]/85 shadow-[0_20px_60px_rgba(0,0,0,0.65)] opacity-100 scale-100'
                  : 'border-white/10 bg-[#0C0906]/70 opacity-25 scale-[0.98]'
              }`}
            >
              <div className="absolute inset-0">
                <SafeImage
                  src={ASSETS.burgerFeast}
                  alt="HB Fast Food & Ice Bar burger combo"
                  objectPosition="55% 65%"
                  className={`h-full w-full object-cover transition-opacity duration-700 ${
                    lightVisible ? 'opacity-35' : 'opacity-10'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0C0805]/85 via-[#0C0805]/65 to-[#0C0805]/92" />
              </div>

              <div className="relative z-10">
                <BrandLogo size="lg" className="mx-auto" showText={false} />
                <h2 className="mt-3 font-display italic text-2xl sm:text-3xl font-extrabold text-[#FFC107] leading-tight">
                  HB Fast Food &amp; Ice Bar
                </h2>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#EAE0D0]">
                  Faisalabad · Fresh &amp; Delicious
                </p>

                <div className="mt-5 mx-auto w-full max-w-xs h-40 overflow-hidden rounded-2xl border border-[#FFC107]/40 shadow-2xl">
                  <SafeImage
                    src={ASSETS.burgerFeast}
                    alt="Freshly grilled cheeseburger and fries"
                    objectPosition="66% 58%"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Minimalist Lamp Base Shadow */}
            <div
              className={`mt-4 h-1.5 w-44 rounded-full transition-all duration-500 ${
                lightVisible ? 'bg-[#5B4527]' : 'bg-[#1D1712]'
              }`}
            />

            {/* Accessible tap toggle button visible anytime so light can toggle ON/OFF cleanly */}
            <button
              type="button"
              onClick={triggerLampToggle}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#FFC107]/40 bg-[#1B130B]/85 px-4 py-1.5 text-xs font-semibold text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A] transition-colors cursor-pointer"
            >
              {lightVisible ? 'Turn Light Off' : 'Pull String / Turn Light On'}
            </button>
          </div>
        </div>

        {/* RIGHT SIDE: Glowing Dark-Glass Login Card (ONLY Name & Email!) */}
        <div
          className={`lg:col-span-6 transition-all duration-700 ease-out ${
            lightVisible
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 translate-y-6 scale-95 pointer-events-none'
          }`}
        >
          <div className="mx-auto w-full max-w-md rounded-3xl border border-[#FFC107]/40 bg-[#150F0A]/90 backdrop-blur-md p-7 sm:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.75)] text-[#FAF5EE]">
            {user ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FFC107] text-[#1A120A] text-xl font-extrabold uppercase shadow-lg">
                    {user.name.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <h1 className="font-display text-2xl font-extrabold text-[#FFC107] truncate">
                      Welcome, {user.name}
                    </h1>
                    <p className="text-xs text-[#D6C7B6] truncate">{user.email}</p>
                  </div>
                </div>

                {/* Explicit Confirmation Message requested by user */}
                <div className="rounded-2xl bg-[#183320] border border-[#2E7D32]/60 p-4 text-sm text-[#D9FBE0]">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#4ADE80]" />
                    <div className="flex-1">
                      <p className="font-bold text-white leading-snug">
                        Aap ki website <span className="text-[#FFC107]">{activeName}</span> ke naam se sign in ho gayi hai!
                      </p>
                      <button
                        type="button"
                        onClick={() => speakSignInMessage(activeName)}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FFC107] hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Sunain Dobara
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#C7B7A5] mb-2">
                    Past Orders ({orders.length})
                  </h2>
                  {orders.length === 0 ? (
                    <p className="text-xs text-[#9D8B77]">
                      Abhi koi order nahi hua. Apna pehla burger ya shawarma order karein!
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {orders.map((ord) => (
                        <li
                          key={ord.id}
                          className="rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-xs"
                        >
                          <div className="flex justify-between font-bold text-white">
                            <span>Order #{ord.id}</span>
                            <span className="tabular-nums text-[#FFC107]">
                              ${ord.total.toFixed(2)}
                            </span>
                          </div>
                          <p className="text-[#B8A692] mt-0.5">
                            {ord.date} · {ord.status}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('order')}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FFC107] py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Order Food
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-bold text-[#FAF5EE] hover:border-[#FFC107] hover:text-[#FFC107] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-center mb-7">
                  <h1 className="font-display text-3xl font-extrabold text-white">
                    Welcome Back
                  </h1>
                  <p className="mt-1.5 text-xs text-[#C7B7A5]">
                    Sirf apna Name aur Email likh kar sign in karein
                  </p>
                  <button
                    type="button"
                    onClick={speakSignInInstructions}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#FFC107]/40 bg-[#FFC107]/10 px-3.5 py-1 text-[11px] font-bold text-[#FFC107] hover:bg-[#FFC107]/20 transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Rehnumai Sunain
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="hb-name" className="block text-xs font-semibold text-[#E8D9C5] mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-[#FFC107]/80 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        id="hb-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="h-12 w-full rounded-xl border border-white/15 bg-[#0E0905]/90 pl-11 pr-4 text-sm text-white placeholder:text-[#8E7D6A] focus:border-[#FFC107] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/25"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="hb-email" className="block text-xs font-semibold text-[#E8D9C5] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-[#FFC107]/80 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        id="hb-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-12 w-full rounded-xl border border-white/15 bg-[#0E0905]/90 pl-11 pr-4 text-sm text-white placeholder:text-[#8E7D6A] focus:border-[#FFC107] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/25"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FFC107] to-[#E89611] py-3.5 text-sm font-extrabold text-[#1A120A] hover:brightness-105 active:scale-[0.99] transition-all shadow-[0_8px_24px_rgba(255,193,7,0.35)] cursor-pointer"
                  >
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>

        {/* Compact Contact & Delivery Hours Strip on Sign In page */}
        <div className="lg:col-span-12 mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-[#FFC107]/20 bg-[#120C07]/75 px-5 py-3 text-xs text-[#D6C7B6]">
          <a href={shopSettings.phoneHref} className="inline-flex items-center gap-1.5 hover:text-[#FFC107] transition-colors">
            <Phone className="h-3.5 w-3.5 text-[#FFC107]" />
            <span className="tabular-nums font-semibold">{shopSettings.phoneDisplay}</span>
          </a>
          <a href={shopSettings.emailHref} className="inline-flex items-center gap-1.5 hover:text-[#FFC107] transition-colors">
            <Mail className="h-3.5 w-3.5 text-[#FFC107]" />
            <span className="font-semibold">{shopSettings.email}</span>
          </a>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-1.5 hover:text-[#FFC107] transition-colors cursor-pointer"
          >
            <Clock className="h-3.5 w-3.5 text-[#FFC107]" />
            <span>{shopSettings.hoursSummary}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
