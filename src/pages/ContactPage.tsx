import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronUp, Clock, Mail, MapPin, Phone, Trash2 } from 'lucide-react';
import { ASSETS, DELIVERY_HOURS } from '../data/storeData';
import type { ContactMessage } from '../types';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';

interface ContactPageProps {
  messages: ContactMessage[];
  onSendMessage: (msg: Omit<ContactMessage, 'id' | 'date'>) => void;
  onDeleteMessage: (id: string) => void;
}

export function ContactPage({ messages, onSendMessage, onDeleteMessage }: ContactPageProps) {
  const { shopSettings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [hoursOpen, setHoursOpen] = useState(true);

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    onSendMessage({ name: name.trim(), email: email.trim(), message: message.trim() });
    setName('');
    setEmail('');
    setMessage('');
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="relative overflow-hidden bg-[#0C0805] text-[#FAF5EE] min-h-[78vh]">
      <Ambient3DBackdrop />
      <section className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left column: Title + Map/Storefront + Contact Info */}
          <div className="lg:col-span-7">
            <h1 className="animate-hero-rise hero-delay-1 font-display italic text-5xl sm:text-6xl font-extrabold text-gold-shimmer leading-tight">
              Contact Us
            </h1>
            <p className="animate-hero-rise hero-delay-2 mt-2 font-display italic text-xl sm:text-2xl text-white font-semibold">
              We&apos;d Love to Hear from You!
            </p>
            <p className="animate-hero-rise hero-delay-3 mt-3 text-sm sm:text-base text-[#D6C7B6] max-w-lg leading-relaxed">
              Have questions about home delivery, party orders, or our Ice Bar menu? Reach out to HB Fast Food &amp; Ice Bar in Faisalabad anytime.
            </p>

            {/* Map & Contact Info Card */}
            <ScrollReveal variant="tilt-in">
              <div className="mt-9 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center rounded-3xl bg-[#18110B] border border-[#FFC107]/30 p-5 sm:p-6 shadow-xl hover:border-[#FFC107]/55 transition-colors">
              {/* Stylized Faisalabad Map */}
              <div className="sm:col-span-6 relative h-52 overflow-hidden rounded-2xl bg-[#EFE9DD] border border-[#D8CBB6]">
                <svg viewBox="0 0 320 220" className="h-full w-full" aria-label="Map of HB Fast Food & Ice Bar in Faisalabad">
                  <rect width="320" height="220" fill="#ECE6D9" />
                  <rect x="18" y="24" width="64" height="46" rx="8" fill="#D5E4C8" />
                  <rect x="234" y="138" width="68" height="58" rx="8" fill="#D5E4C8" />
                  <path d="M0 78 L320 62" stroke="#FFFFFF" strokeWidth="10" />
                  <path d="M0 156 L320 144" stroke="#FFFFFF" strokeWidth="8" />
                  <path d="M92 0 L108 220" stroke="#FFFFFF" strokeWidth="9" />
                  <path d="M214 0 L196 220" stroke="#F8F1E3" strokeWidth="6" />
                  <path d="M148 0 L158 220" stroke="#FDE68A" strokeWidth="7" />
                  <rect x="116" y="88" width="26" height="46" rx="3" fill="#DED4C3" />
                  <rect x="166" y="84" width="28" height="36" rx="3" fill="#DED4C3" />
                  <rect x="22" y="96" width="54" height="40" rx="3" fill="#DED4C3" />
                  <rect x="224" y="80" width="70" height="46" rx="3" fill="#DED4C3" />
                  <text x="18" y="72" fontSize="8" fill="#6B5C4D" fontWeight="600">Main Road Faisalabad</text>
                  <text x="118" y="206" fontSize="8" fill="#6B5C4D" fontWeight="600">Faisalabad City</text>
                  <g transform="translate(154, 96)">
                    <circle cx="0" cy="0" r="24" fill="#D62018" opacity="0.16" />
                    <circle cx="0" cy="0" r="13" fill="#D62018" opacity="0.24" />
                    <path
                      d="M0 -24 C-9 -24 -16 -17 -16 -8 C-16 4 0 20 0 20 C0 20 16 4 16 -8 C16 -17 9 -24 0 -24 Z"
                      fill="#D62018"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <circle cx="0" cy="-9" r="5" fill="#FFC107" />
                  </g>
                </svg>
                <div className="absolute bottom-2 left-2 rounded-md bg-[#1A120A]/85 px-2.5 py-1 text-[10px] font-bold text-[#FFC107] backdrop-blur-sm">
                  HB Fast Food &amp; Ice Bar · Faisalabad
                </div>
              </div>

              {/* Contact Info */}
              <div className="sm:col-span-6 space-y-4">
                <h2 className="font-display text-xl font-extrabold text-[#FFC107]">
                  Our Contact Info
                </h2>

                <a href={shopSettings.phoneHref} className="flex items-center gap-3 group">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC107]/15 text-[#FFC107] group-hover:bg-[#FFC107] group-hover:text-[#1A120A] transition-colors">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] text-[#B8A692]">Phone / Free Home Delivery</p>
                    <p className="text-sm font-bold text-white tabular-nums">{shopSettings.phoneDisplay}</p>
                  </div>
                </a>

                <a href={shopSettings.emailHref} className="flex items-center gap-3 group">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC107]/15 text-[#FFC107] group-hover:bg-[#FFC107] group-hover:text-[#1A120A] transition-colors">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#B8A692]">Email</p>
                    <p className="text-sm font-bold text-white truncate">{shopSettings.email}</p>
                  </div>
                </a>

                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC107]/15 text-[#FFC107]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] text-[#B8A692]">Location</p>
                    <p className="text-sm font-bold text-white">{shopSettings.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC107]/15 text-[#FFC107]">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] text-[#B8A692]">Delivery Hours</p>
                    <p className="text-xs font-bold text-white">{shopSettings.hoursSummary}</p>
                  </div>
                </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Daily Delivery Routine Card */}
            <div className="mt-6 overflow-hidden rounded-3xl bg-[#FAF5EE] text-[#1A120A] border border-[#E7DAC6] shadow-xl">
              <button
                type="button"
                onClick={() => setHoursOpen((prev) => !prev)}
                className="flex w-full items-center justify-between bg-[#EFE8DC] px-6 py-4 text-left hover:bg-[#E7DEC9] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <ChevronUp
                    className={`h-5 w-5 text-[#4A3B2D] transition-transform duration-200 ${
                      hoursOpen ? '' : 'rotate-180'
                    }`}
                  />
                  <span className="text-base font-extrabold text-[#1A120A]">Delivery</span>
                </div>
                <span className="text-xs font-semibold text-[#6B5C4D]">Daily Routine</span>
              </button>

              {hoursOpen && (
                <div className="divide-y divide-[#EDE4D5] px-6 py-2">
                  {DELIVERY_HOURS.map((row) => {
                    const isToday = row.day.toLowerCase() === todayName.toLowerCase();
                    return (
                      <div
                        key={row.day}
                        className="grid grid-cols-12 items-start gap-3 py-3 text-sm"
                      >
                        <div className={`col-span-6 ${isToday ? 'font-extrabold text-[#1A120A]' : 'font-medium text-[#3D3125]'}`}>
                          <p>{row.day}</p>
                          {row.subLabel && (
                            <p className="mt-0.5 text-xs font-normal text-[#6B5C4D]">
                              {row.subLabel}
                            </p>
                          )}
                        </div>
                        <div className={`col-span-6 ${isToday ? 'font-extrabold text-[#1A120A]' : 'font-medium text-[#3D3125]'}`}>
                          <p className="tabular-nums">{row.hours}</p>
                          {row.note && (
                            <p className="mt-0.5 text-xs font-normal text-[#6B5C4D]">
                              {row.note}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Real Shopfront Preview Banner */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="relative h-36 overflow-hidden rounded-2xl border border-[#FFC107]/25">
                <SafeImage
                  src={ASSETS.shopSign}
                  alt="HB Fast Food & Ice Bar sign"
                  objectPosition="50% 45%"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="relative h-36 overflow-hidden rounded-2xl border border-[#FFC107]/25">
                <SafeImage
                  src={ASSETS.shopMenuBoard}
                  alt="HB Fast Food menu board with JazzCash"
                  objectPosition="50% 50%"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {messages.length > 0 && (
              <div className="mt-6 rounded-2xl bg-[#18110B] border border-white/10 p-5">
                <h3 className="text-sm font-bold text-[#FFC107] mb-3">
                  Your Recent Messages ({messages.length})
                </h3>
                <ul className="space-y-2.5 text-xs text-[#E8D9C5]">
                  {messages.slice(0, 3).map((m) => (
                    <li
                      key={m.id}
                      className="rounded-xl bg-black/30 px-3.5 py-2.5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block font-semibold text-white">{m.name}</span>
                        <p className="mt-1 line-clamp-2 text-[#E8D9C5]">{m.message}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="text-[11px] text-[#C7B7A5] whitespace-nowrap">{m.date}</span>
                        <button
                          type="button"
                          onClick={() => onDeleteMessage(m.id)}
                          aria-label={`Delete message from ${m.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#EF4444]/40 bg-[#EF4444]/15 px-2 py-0.5 text-[10px] font-bold text-[#FCA5A5] hover:bg-[#EF4444] hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right column: Cream Form Card */}
          <ScrollReveal variant="slide-right" className="lg:col-span-5">
            <div className="rounded-3xl bg-[#FAF5EE] text-[#1A120A] p-7 sm:p-9 shadow-2xl border border-[#E7DAC6]">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A]">
                Send Us a Message
              </h2>
              <p className="mt-1.5 text-sm text-[#6B5C4D]">
                We usually respond within a few hours during opening hours.
              </p>

              {submitted && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] p-3.5 text-sm text-[#14532D]">
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#15803D]" />
                  <div>
                    <p className="font-bold">Message sent!</p>
                    <p className="text-xs mt-0.5">Thanks for contacting HB Fast Food & Ice Bar. Our team will get back to you shortly.</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-bold text-[#4A3B2D] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Muhammad Ali"
                    className="h-11 w-full rounded-xl border border-[#DFD2BD] bg-white px-4 text-sm text-[#1A120A] placeholder:text-[#9D8B77] focus:border-[#FFC107] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/25"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-bold text-[#4A3B2D] mb-1.5">
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#DFD2BD] bg-white px-4 text-sm text-[#1A120A] placeholder:text-[#9D8B77] focus:border-[#FFC107] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/25"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-bold text-[#4A3B2D] mb-1.5">
                    Your Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your order, feedback, or event inquiry..."
                    className="w-full rounded-xl border border-[#DFD2BD] bg-white p-4 text-sm text-[#1A120A] placeholder:text-[#9D8B77] focus:border-[#FFC107] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/25 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] py-3.5 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-[0.99] transition-all shadow-md cursor-pointer"
                >
                  Send Message
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
