import { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { PROMO_CODES } from '../data/storeData';
import type { CartItem, PageRoute } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onNavigate: (page: PageRoute) => void;
}

export function computeCartTotals(cart: CartItem[], promoCode: string) {
  const subtotal = cart.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);
  const code = promoCode.trim().toUpperCase();
  const promo = PROMO_CODES[code];
  let discount = 0;
  let promoLabel = '';

  if (promo && subtotal >= promo.minOrder) {
    discount = promo.percent ? (subtotal * promo.percent) / 100 : promo.flat || 0;
    discount = Math.min(discount, subtotal);
    promoLabel = promo.label;
  }

  const deliveryFee = subtotal === 0 || subtotal >= 20 ? 0 : 1.99;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return { subtotal, discount, deliveryFee, total, promoLabel, validCode: Boolean(promo && subtotal >= promo.minOrder) };
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  promoCode,
  onApplyPromo,
  onNavigate,
}: CartDrawerProps) {
  const [inputCode, setInputCode] = useState(promoCode);
  const [feedback, setFeedback] = useState('');

  if (!isOpen) return null;

  const { subtotal, discount, deliveryFee, total, promoLabel, validCode } = computeCartTotals(cart, promoCode);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputCode.trim().toUpperCase();
    if (!clean) {
      onApplyPromo('');
      setFeedback('');
      return;
    }
    const found = PROMO_CODES[clean];
    if (!found) {
      setFeedback('Invalid code. Try HB20, BURGER25, or HB15.');
      return;
    }
    if (subtotal < found.minOrder) {
      setFeedback(`Minimum order of $${found.minOrder.toFixed(2)} required for ${clean}.`);
      return;
    }
    onApplyPromo(clean);
    setFeedback(`Applied: ${found.label}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="animate-backdrop-in fixed inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF5EE] text-[#1A120A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5D7C2] bg-[#120C07] px-5 py-4 text-[#FAF5EE]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#FFC107]" />
            <h2 className="text-lg font-bold">Your Order</h2>
            <span className="text-xs text-[#C7B7A5] tabular-nums">
              ({cart.reduce((n, c) => n + c.quantity, 0)} items)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#FAF5EE] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F2E9DB] text-[#A88C62]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-[#1A120A]">Your cart is empty</h3>
              <p className="mt-1.5 text-sm text-[#6B5C4D] max-w-xs">
                Explore our fresh burgers, creamy shawarmas, charcoal BBQ, and Ice Bar shakes to start your order.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('menu');
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-5 py-2.5 text-sm font-bold text-[#1A120A] hover:bg-[#F5B000] transition-colors cursor-pointer"
              >
                Browse Menu
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map(({ item, quantity }) => (
                <li
                  key={item.id}
                  className="flex gap-3 rounded-xl border border-[#E7DAC6] bg-white p-3 hover:border-[#FFC107]/60 hover:shadow-sm transition-all duration-200"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#1A120A]">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      objectPosition={item.imagePosition}
                      filter={item.imageFilter}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#1A120A]">{item.name}</h3>
                        <p className="text-xs text-[#6B5C4D]">{item.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#9B8A78] hover:text-[#D62018] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#E0D2BC] bg-[#FAF5EE]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#1A120A] hover:bg-[#FFC107]/30 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#1A120A] hover:bg-[#FFC107]/30 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-[#1A120A] tabular-nums">
                        ${(item.price * quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5D7C2] bg-white px-5 py-4 space-y-3.5">
            <form onSubmit={handleApply} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="h-3.5 w-3.5 text-[#8A7764] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="Promo code (e.g. HB20)"
                    className="h-9 w-full rounded-lg border border-[#E0D2BC] bg-[#FAF5EE] pl-8 pr-3 text-xs uppercase tracking-wide text-[#1A120A] focus:border-[#FFC107] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#1A120A] px-3.5 text-xs font-bold text-[#FFC107] hover:bg-[#2F2114] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {feedback && (
                <p className={`text-[11px] font-medium ${validCode ? 'text-[#1D7A3A]' : 'text-[#D62018]'}`}>
                  {feedback}
                </p>
              )}
              {validCode && !feedback && (
                <p className="text-[11px] font-medium text-[#1D7A3A]">
                  {promoCode.toUpperCase()} applied — {promoLabel}
                </p>
              )}
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6B5C4D]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#1D7A3A]">
                  <span>Discount ({promoCode.toUpperCase()})</span>
                  <span className="tabular-nums font-semibold">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B5C4D]">
                <span>Delivery {subtotal >= 20 ? '(Free over $20)' : ''}</span>
                <span className="tabular-nums font-medium">
                  {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EDE1CF] pt-2 text-base font-extrabold text-[#1A120A]">
                <span>Total</span>
                <span className="tabular-nums">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('order');
              }}
              className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] py-3 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] active:scale-[0.99] transition-all shadow cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
