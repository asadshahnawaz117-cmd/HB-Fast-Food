import { useRef, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Printer,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { ASSETS } from '../data/storeData';
import type { CartItem, MenuItem, OrderRecord, PageRoute, UserProfile } from '../types';
import { useStore } from '../context/StoreContext';
import { computeCartTotals } from '../components/CartDrawer';
import { OrderTrackerPrinter } from '../components/OrderTrackerPrinter';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';
import { HeroEmbers } from '../components/HeroEmbers';
import { MagneticButton } from '../components/MagneticButton';

const SAMPLE_PREVIEW_ORDER: OrderRecord = {
  id: 'HB-3401',
  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  items: [
    { name: 'Classic Cheese Burger', quantity: 1, price: 5.99 },
    { name: 'Special Chicken Shawarma', quantity: 2, price: 3.49 },
    { name: 'Mango Ice Cream Shake', quantity: 1, price: 3.49 },
  ],
  subtotal: 16.46,
  discount: 0,
  deliveryFee: 0,
  total: 16.46,
  paymentMethod: 'COD',
  address: 'Main Road, Faisalabad',
  phone: '03044930444',
  customerName: 'Guest Customer',
  status: 'Confirmed',
};

interface OrderOnlinePageProps {
  cart: CartItem[];
  promoCode: string;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onAddToCart: (item: MenuItem) => void;
  onPlaceOrder: (details: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: 'COD' | 'Card';
  }) => OrderRecord;
  orders: OrderRecord[];
  user: UserProfile | null;
  onNavigate: (page: PageRoute) => void;
}

const STEPS = [
  { num: '1', title: 'Browse Menu', subtitle: 'Choose your favorite food' },
  { num: '2', title: 'Place Order', subtitle: 'Add to cart & checkout' },
  { num: '3', title: 'Get Delivered', subtitle: 'Enjoy your hot meal' },
];

export function OrderOnlinePage({
  cart,
  promoCode,
  onUpdateQty,
  onRemoveItem,
  onAddToCart,
  onPlaceOrder,
  orders,
  user,
  onNavigate,
}: OrderOnlinePageProps) {
  const { menuItems } = useStore();
  const checkoutRef = useRef<HTMLElement>(null);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '+92 ');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Card'>('COD');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const { subtotal, discount, deliveryFee, total, validCode } = computeCartTotals(cart, promoCode);
  const quickSuggestions = menuItems.filter((i) => i.isSignature).slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const order = onPlaceOrder({
      customerName: customerName.trim() || 'Guest Customer',
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod,
    });
    setConfirmedOrder(order);
    setAddress('');
  };

  return (
    <div className="bg-[#FAF5EE] min-h-[75vh]">
      {/* Dark Order Online Hero */}
      <section className="relative overflow-hidden bg-[#0C0805]">
        <Ambient3DBackdrop />
        <HeroEmbers />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            <div className="lg:col-span-6">
              <h1 className="animate-hero-rise hero-delay-1 font-display italic text-5xl sm:text-6xl font-extrabold text-gold-shimmer leading-tight">
                Order Online
              </h1>
              <p className="animate-hero-rise hero-delay-2 mt-2 font-display italic text-xl sm:text-2xl text-white font-semibold">
                Fast &amp; Easy Ordering
              </p>
              <p className="animate-hero-rise hero-delay-3 mt-3 text-sm sm:text-base text-[#DED2C2] max-w-md">
                Get freshly grilled burgers, creamy chicken shawarma, charcoal BBQ tikka, crispy zinger, cream chaat, and Ice Bar shakes delivered to your doorstep in Faisalabad!
              </p>
              <div className="animate-hero-rise hero-delay-4 mt-7 flex flex-wrap gap-3">
                <MagneticButton
                  onClick={() => checkoutRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-6 py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors shadow-[0_8px_24px_rgba(255,193,7,0.3)] cursor-pointer"
                >
                  Start Order
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-[#FAF5EE] hover:border-[#FFC107] hover:text-[#FFC107] transition-colors cursor-pointer"
                >
                  Browse Menu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(orders[0] ?? SAMPLE_PREVIEW_ORDER);
                    window.setTimeout(() => checkoutRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
                  }}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#FFC107]/50 bg-[#1B130B] px-6 py-3 text-sm font-bold text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A] transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  Print Receipt
                </button>
              </div>
            </div>

            {/* Phone mockup visual with orbital ring & conic frame */}
            <div className="lg:col-span-6 flex items-center justify-center relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-64 w-64 rounded-full border border-[#FFC107]/30 animate-holo-spin"
              />
              <div className="relative flex items-center justify-center animate-soft-float">
                <div className="w-56 sm:w-64 rounded-[2.2rem] bg-[#17110B] p-2.5 border-2 border-[#FFC107]/70 shadow-[0_25px_65px_rgba(255,193,7,0.2)]">
                  <div className="relative overflow-hidden rounded-[1.7rem] bg-[#0C0805] h-72 sm:h-80">
                    <SafeImage
                      src={ASSETS.burgerFeast}
                      alt="Order burgers online with HB Fast Food & Ice Bar"
                      objectPosition="64% 58%"
                      className="h-full w-full object-cover animate-hero-zoom"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
                    <div className="absolute top-4 inset-x-4 text-center">
                      <span className="font-display italic text-lg font-extrabold text-gold-shimmer">
                        HB Fast Food &amp; Ice Bar
                      </span>
                    </div>
                    <div className="absolute bottom-4 inset-x-4 rounded-xl bg-[#FFC107] py-2 text-center text-xs font-extrabold text-[#1A120A] shadow-lg">
                      Order Now · Free Over $20
                    </div>
                  </div>
                </div>
                <div className="animate-pulse-ring absolute -bottom-3 -right-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFC107] text-[#1A120A] shadow-xl border-4 border-[#0C0805]">
                  <ShoppingCart className="h-6 w-6" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Horizontal Bar */}
      <ScrollReveal variant="tilt-in" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-7 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE0D0] rounded-2xl bg-white border border-[#E7DAC6] shadow-xl overflow-hidden">
          {STEPS.map((step) => (
            <div key={step.num} className="group flex flex-col items-center text-center px-6 py-5 hover:bg-[#FAF5EE] transition-colors">
              <span className="animate-pulse-ring flex h-8 w-8 items-center justify-center rounded-full bg-[#FFC107] text-sm font-extrabold text-[#1A120A] mb-2 transition-transform duration-300 group-hover:scale-110">
                {step.num}
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-[#1A120A]">{step.title}</h2>
              <p className="text-xs text-[#6B5C4D] mt-0.5">{step.subtitle}</p>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* Live Checkout Section */}
      <section ref={checkoutRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {confirmedOrder ? (
          <OrderTrackerPrinter
            initialOrder={confirmedOrder}
            allOrders={orders}
            onOrderMore={() => {
              setConfirmedOrder(null);
              onNavigate('menu');
            }}
            onBackHome={() => {
              setConfirmedOrder(null);
              onNavigate('home');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Cart review + quick add */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-3xl bg-white border border-[#E7DAC6] p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-2xl font-extrabold text-[#1A120A]">
                    Your Order Basket
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    className="text-xs font-bold text-[#C27803] hover:underline cursor-pointer"
                  >
                    + Add from Menu
                  </button>
                </div>

                {cart.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-[#6B5C4D]">
                      Your basket is empty. Add items below or visit our full Menu page.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-[#EFE5D5]">
                    {cart.map(({ item, quantity }) => (
                      <li key={item.id} className="flex items-center gap-4 py-3.5">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#1A120A]">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            objectPosition={item.imagePosition}
                            filter={item.imageFilter}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-[#1A120A] truncate">{item.name}</h3>
                          <p className="text-xs text-[#6B5C4D] tabular-nums">
                            ${item.price.toFixed(2)} each
                          </p>
                        </div>
                        <div className="inline-flex items-center rounded-full border border-[#DFD2BD] bg-[#FAF5EE]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#FFC107]/30 cursor-pointer"
                            aria-label={`Decrease ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#FFC107]/30 cursor-pointer"
                            aria-label={`Increase ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="w-16 text-right text-sm font-extrabold text-[#1A120A] tabular-nums">
                          ${(item.price * quantity).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="text-[#9D8B77] hover:text-[#D62018] cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Quick add favorites */}
              <div className="rounded-3xl bg-white border border-[#E7DAC6] p-6 sm:p-7 shadow-sm">
                <h3 className="text-base font-extrabold text-[#1A120A] mb-4">Quick Add Favorites</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {quickSuggestions.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-[#EDE2D0] bg-[#FAF5EE] p-2.5"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#1A120A]">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          objectPosition={item.imagePosition}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#1A120A] truncate">{item.name}</p>
                        <p className="text-xs font-extrabold text-[#C27803] tabular-nums">
                          ${item.price.toFixed(2)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className="rounded-full bg-[#FFC107] px-3 py-1.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] cursor-pointer"
                      >
                        Add +
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Delivery Checkout Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl bg-white border border-[#E7DAC6] p-6 sm:p-8 shadow-xl space-y-4 lg:sticky lg:top-[84px]"
              >
                <h2 className="font-display text-2xl font-extrabold text-[#1A120A]">
                  Delivery Details
                </h2>

                <div>
                  <label htmlFor="ord-name" className="block text-xs font-bold text-[#4A3B2D] mb-1">
                    Full Name
                  </label>
                  <input
                    id="ord-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] px-4 text-sm text-[#1A120A] focus:border-[#FFC107] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ord-phone" className="block text-xs font-bold text-[#4A3B2D] mb-1">
                    Phone Number
                  </label>
                  <input
                    id="ord-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03044930444"
                    className="h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] px-4 text-sm text-[#1A120A] focus:border-[#FFC107] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ord-addr" className="block text-xs font-bold text-[#4A3B2D] mb-1">
                    Delivery Address (Faisalabad)
                  </label>
                  <textarea
                    id="ord-addr"
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Street / Stop, Faisalabad"
                    className="w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] p-3 text-sm text-[#1A120A] focus:border-[#FFC107] focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#4A3B2D] mb-2">Payment Method</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                        paymentMethod === 'COD'
                          ? 'border-[#FFC107] bg-[#FFC107]/20 text-[#1A120A]'
                          : 'border-[#DFD2BD] bg-white text-[#6B5C4D]'
                      }`}
                    >
                      <Banknote className="h-4 w-4" />
                      Cash on Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Card')}
                      className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                        paymentMethod === 'Card'
                          ? 'border-[#FFC107] bg-[#FFC107]/20 text-[#1A120A]'
                          : 'border-[#DFD2BD] bg-white text-[#6B5C4D]'
                      }`}
                    >
                      <CreditCard className="h-4 w-4" />
                      Card Payment
                    </button>
                  </div>
                </div>

                <div className="border-t border-[#EFE5D5] pt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6B5C4D]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">${subtotal.toFixed(2)}</span>
                  </div>
                  {validCode && discount > 0 && (
                    <div className="flex justify-between text-[#15803D]">
                      <span>Discount ({promoCode.toUpperCase()})</span>
                      <span className="tabular-nums">-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6B5C4D]">
                    <span>Delivery</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-lg font-extrabold text-[#1A120A] border-t border-[#EFE5D5]">
                    <span>Total</span>
                    <span className="tabular-nums">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={cart.length === 0}
                  className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] py-3.5 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow cursor-pointer"
                >
                  Place Order · ${total.toFixed(2)}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Recent order history */}
        {orders.length > 0 && !confirmedOrder && (
          <div className="mt-12 rounded-3xl bg-white border border-[#E7DAC6] p-6 sm:p-8">
            <h3 className="font-display text-xl font-extrabold text-[#1A120A] mb-4">
              Recent Orders
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders.slice(0, 3).map((ord) => (
                <div key={ord.id} className="rounded-2xl bg-[#FAF5EE] border border-[#E7DAC6] p-4 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-[#1A120A]">Order #{ord.id}</span>
                    <span className="text-xs font-bold text-[#15803D]">{ord.status}</span>
                  </div>
                  <p className="text-xs text-[#6B5C4D]">{ord.date}</p>
                  <p className="mt-2 text-xs text-[#4A3B2D] line-clamp-2">
                    {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </p>
                  <p className="mt-2 font-extrabold text-[#1A120A] tabular-nums">
                    ${ord.total.toFixed(2)} · {ord.paymentMethod}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedOrder(ord);
                      window.setTimeout(() => checkoutRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
                    }}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0C0805] py-2 text-xs font-extrabold text-[#FFC107] hover:bg-[#23180E] transition-colors cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Track &amp; Print Receipt
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
