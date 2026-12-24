import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChefHat,
  Printer,
  RefreshCw,
  Search,
  Truck,
} from 'lucide-react';
import { ASSETS } from '../data/storeData';
import type { OrderRecord } from '../types';
import { SafeImage } from './SafeImage';

interface OrderTrackerPrinterProps {
  initialOrder: OrderRecord;
  allOrders: OrderRecord[];
  onOrderMore?: () => void;
  onBackHome?: () => void;
}

const STAGES = [
  {
    key: 'ordered',
    label: 'Ordered',
    heading: 'Order placed',
    note: 'Order received at HB Fast Food & Ice Bar, Faisalabad.',
  },
  {
    key: 'preparing',
    label: 'Preparing',
    heading: 'Preparing your meal',
    note: 'Our kitchen is grilling your burgers & shawarma fresh right now.',
  },
  {
    key: 'out',
    label: 'Out for delivery',
    heading: 'Out for delivery',
    note: 'Courier rider is on the way to your doorstep in Faisalabad.',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    heading: 'Delivered',
    note: 'Delivered safely today. Enjoy your meal!',
  },
] as const;

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1];

export function OrderTrackerPrinter({
  initialOrder,
  allOrders,
  onOrderMore,
  onBackHome,
}: OrderTrackerPrinterProps) {
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord>(initialOrder);
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [stageIndex, setStageIndex] = useState(0);
  const [printRunId, setPrintRunId] = useState(1);
  const [isPrinting, setIsPrinting] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setSelectedOrder(initialOrder);
    setStageIndex(0);
    setPrintRunId((n) => n + 1);
  }, [initialOrder]);

  useEffect(() => {
    setIsPrinting(true);
    const t = window.setTimeout(() => setIsPrinting(false), 1500);
    return () => window.clearTimeout(t);
  }, [printRunId]);

  const firstName = useMemo(() => {
    const clean = selectedOrder.customerName.trim();
    return clean ? clean.split(' ')[0] : 'Friend';
  }, [selectedOrder.customerName]);

  const orderLabel = selectedOrder.id.startsWith('HB-')
    ? selectedOrder.id
    : `HB-${selectedOrder.id}`;

  const currentStage = STAGES[stageIndex];

  const handlePrintAgain = () => {
    setPrintRunId((n) => n + 1);
  };

  const handleSavePrint = () => {
    window.print();
  };

  const handleAdvanceStage = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setStageIndex((prev) => (prev + 1) % STAGES.length);
      setRefreshing(false);
    }, 320);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 450);
  };

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupInput.trim().toUpperCase().replace(/^#?HB-?/, '');
    if (!q) return;
    const found = allOrders.find(
      (o) => o.id.toUpperCase().replace(/^HB-?/, '') === q
    );
    if (found) {
      setSelectedOrder(found);
      setLookupError('');
      setStageIndex(0);
      setPrintRunId((n) => n + 1);
    } else {
      setLookupError(`Order "${lookupInput.trim()}" not found. Pick a recent order below.`);
    }
  };

  const recentChips = useMemo(() => {
    const exists = allOrders.some((o) => o.id === selectedOrder.id);
    return exists ? allOrders.slice(0, 4) : [selectedOrder, ...allOrders].slice(0, 4);
  }, [allOrders, selectedOrder]);

  return (
    <div className="space-y-5">
      {/* Top Order Lookup Card matching video */}
      <div className="rounded-2xl bg-white border border-[#E7DAC6] p-4 sm:p-5 shadow-sm">
        <p className="text-xs sm:text-sm text-[#6B5C4D] mb-3">
          Enter your Order ID (e.g. <span className="font-bold text-[#1A120A]">#HB-3401</span>) to track live progress and print your thermal receipt.
        </p>
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#8A7B6D] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => {
                setLookupInput(e.target.value);
                if (lookupError) setLookupError('');
              }}
              placeholder="Enter your Order ID (e.g. HB-3401)..."
              className="h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] pl-10 pr-4 text-sm text-[#1A120A] focus:border-[#FFC107] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0C0805] px-5 text-xs font-extrabold text-[#FFC107] hover:bg-[#1F150C] transition-colors shrink-0 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
            Track Order
          </button>
        </form>

        {lookupError && (
          <p className="mt-2 text-xs font-semibold text-[#D62018]">{lookupError}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#6B5C4D]">
          <span>Your recent orders:</span>
          {recentChips.map((ord) => {
            const label = ord.id.startsWith('HB-') ? ord.id : `HB-${ord.id}`;
            const active = ord.id === selectedOrder.id;
            return (
              <button
                key={ord.id}
                type="button"
                onClick={() => {
                  setSelectedOrder(ord);
                  setLookupError('');
                  setStageIndex(0);
                  setPrintRunId((n) => n + 1);
                }}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D9E5C] text-white'
                    : 'bg-[#F2E9DB] text-[#1A120A] hover:bg-[#FFC107]'
                }`}
              >
                #{label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Track Order + Side Thermal Receipt Printer Panel */}
      <div className="rounded-3xl bg-white border border-[#E7DAC6] p-5 sm:p-7 shadow-xl">
        {/* Status Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#EFE5D5]">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
              <Check className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1A120A]">
                Order #{orderLabel}
              </h2>
              <p className="text-xs text-[#6B5C4D]">
                Placed on {selectedOrder.date} · {selectedOrder.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Card Payment'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD2BD] bg-[#FAF5EE] px-3.5 py-1.5 text-xs font-bold text-[#1A120A] hover:border-[#FFC107] transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <span className="rounded-full bg-[#15803D] px-3.5 py-1.5 text-xs font-extrabold text-white">
              {currentStage.key === 'delivered' ? 'Delivered' : 'Confirmed'}
            </span>
          </div>
        </div>

        {/* Two-Column Body: Left Order Progress Tracker | Right Thermal Receipt Printer */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Interactive Order Progress Card */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-[#EFE5D5] bg-[#FAF5EE]/65 p-5 sm:p-6">
            <div>
              {/* Order Summary Strip */}
              <div className="flex items-center gap-3.5 rounded-2xl bg-white border border-[#EFE5D5] p-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#1A120A]">
                  <SafeImage
                    src={ASSETS.burgerFeast}
                    alt="HB Fast Food order"
                    objectPosition="64% 58%"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                    HB Fast Food &amp; Ice Bar · #{orderLabel}
                  </p>
                  <p className="text-sm font-extrabold text-[#1A120A] truncate">
                    {selectedOrder.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </p>
                  <p className="text-xs text-[#6B5C4D] truncate">
                    Delivering to {selectedOrder.address || 'Faisalabad, Pakistan'}
                  </p>
                </div>
              </div>

              {/* Large Stage Title */}
              <div className="mt-6">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A]">
                  {currentStage.heading}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#6B5C4D]">
                  Faisalabad Home Delivery · {selectedOrder.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Paid'}
                </p>
              </div>

              {/* 4-Step Icon Progress Bar */}
              <div className="relative mt-7">
                <div className="absolute top-4 left-4 right-4 h-1 rounded-full bg-[#E6DAC7]" />
                <div
                  className="absolute top-4 left-4 h-1 rounded-full bg-[#15803D] transition-all duration-500"
                  style={{ width: `calc(${(stageIndex / (STAGES.length - 1)) * 100}% - 16px)` }}
                />

                <div className="relative grid grid-cols-4 gap-2">
                  {STAGES.map((stage, idx) => {
                    const done = idx <= stageIndex;
                    const Icon =
                      idx === 0
                        ? Check
                        : idx === 1
                          ? ChefHat
                          : idx === 2
                            ? Truck
                            : Check;
                    return (
                      <button
                        key={stage.key}
                        type="button"
                        onClick={() => setStageIndex(idx)}
                        className="flex flex-col items-center text-center cursor-pointer group"
                      >
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                            done
                              ? 'border-[#15803D] bg-[#15803D] text-white shadow-md'
                              : 'border-[#D5C6AF] bg-white text-[#8A7B6D] group-hover:border-[#FFC107]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span
                          className={`mt-2 text-[11px] font-bold leading-tight ${
                            done ? 'text-[#1A120A]' : 'text-[#8A7B6D]'
                          }`}
                        >
                          {stage.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-white border border-[#EFE5D5] px-4 py-3 text-xs sm:text-sm text-[#4A3B2D]">
                {currentStage.note}
              </div>
            </div>

            {/* Action button advancing live stage like the video */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleAdvanceStage}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0C0805] py-3.5 text-sm font-extrabold text-[#FFC107] hover:bg-[#23180E] active:scale-[0.99] transition-all cursor-pointer"
              >
                {refreshing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Refreshing status...
                  </>
                ) : stageIndex < STAGES.length - 1 ? (
                  'Track package'
                ) : (
                  'Restart tracker'
                )}
              </button>

              {(onOrderMore || onBackHome) && (
                <div className="flex gap-2">
                  {onOrderMore && (
                    <button
                      type="button"
                      onClick={onOrderMore}
                      className="flex-1 rounded-full bg-[#FFC107] py-2.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] cursor-pointer"
                    >
                      Order More Food
                    </button>
                  )}
                  {onBackHome && (
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="flex-1 rounded-full border border-[#D7C7B0] bg-white py-2.5 text-xs font-bold text-[#1A120A] hover:bg-[#F2E9DB] cursor-pointer"
                    >
                      Back to Home
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Side-Mounted Black Thermal Receipt Printer Machine */}
          <div className="lg:col-span-5 flex flex-col items-center justify-between rounded-[2rem] bg-[#101012] p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] border border-white/10">
            {/* Printer top slot bezel */}
            <div className="w-full max-w-[290px]">
              <div className="h-3.5 w-full rounded-full bg-gradient-to-b from-[#040404] via-[#1C1C1F] to-[#0A0A0C] border border-white/10 shadow-inner" />

              {/* Receipt clipping slot container so paper physically slides OUT */}
              <div className="relative -mt-1 overflow-hidden px-2.5 pb-2">
                <div
                  key={printRunId}
                  className="thermal-receipt-paper animate-receipt-feed relative bg-white text-[#1A120A] shadow-[0_14px_30px_rgba(0,0,0,0.5)] font-mono"
                >
                  <div className="px-5 pt-5 pb-4 text-[11px] leading-relaxed">
                    <div className="text-center border-b border-dashed border-[#CBD5E1] pb-3">
                      <p className="text-xs font-extrabold tracking-[0.18em] text-[#0F172A]">
                        HB FAST FOOD
                      </p>
                      <p className="text-[10px] tracking-[0.12em] text-[#475569]">
                        &amp; ICE BAR · FAISALABAD
                      </p>
                      <p className="mt-1.5 text-[10px] text-[#475569]">
                        ORDER #{orderLabel} · {selectedOrder.customerName}
                      </p>
                      <p className="text-[10px] text-[#64748B]">
                        {selectedOrder.date}
                      </p>
                    </div>

                    <div className="py-3 space-y-1.5 border-b border-dashed border-[#CBD5E1]">
                      {selectedOrder.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span className="truncate">
                            {it.quantity} {it.name}
                          </span>
                          <span className="font-bold shrink-0 tabular-nums">
                            ${(it.price * it.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="py-2.5 space-y-1 border-b border-dashed border-[#CBD5E1]">
                      <div className="flex justify-between text-[10px] text-[#475569]">
                        <span>Subtotal</span>
                        <span className="tabular-nums">${selectedOrder.subtotal.toFixed(2)}</span>
                      </div>
                      {selectedOrder.discount > 0 && (
                        <div className="flex justify-between text-[10px] text-[#15803D]">
                          <span>Discount</span>
                          <span className="tabular-nums">-${selectedOrder.discount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[10px] text-[#475569]">
                        <span>Delivery</span>
                        <span className="tabular-nums">
                          {selectedOrder.deliveryFee === 0
                            ? 'FREE'
                            : `$${selectedOrder.deliveryFee.toFixed(2)}`}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5">
                      <div className="flex justify-between text-xs font-extrabold text-[#0F172A]">
                        <span>TOTAL</span>
                        <span className="tabular-nums">${selectedOrder.total.toFixed(2)}</span>
                      </div>
                      <p className="mt-1 text-center text-[10px] text-[#64748B]">
                        {selectedOrder.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Card Payment'}
                      </p>
                    </div>

                    {/* Crisp stylized barcode */}
                    <div className="mt-3.5 flex flex-col items-center">
                      <div className="flex h-9 items-stretch justify-center gap-[2px]" aria-hidden="true">
                        {BARCODE_WIDTHS.map((w, idx) => (
                          <span
                            key={idx}
                            style={{ width: `${w}px` }}
                            className="block bg-[#0F172A]"
                          />
                        ))}
                      </div>
                      <p className="mt-1.5 text-[10px] text-[#475569]">
                        Thank you, {firstName}!
                      </p>
                    </div>
                  </div>

                  {/* Serrated receipt tear-off bottom edge */}
                  <div className="receipt-jagged-edge h-2.5 w-full bg-[#101012]" />
                </div>
              </div>
            </div>

            {/* Printer Controls Bar matching video */}
            <div className="mt-4 flex w-full max-w-[290px] items-center justify-center gap-2.5 pt-2">
              {isPrinting ? (
                <div className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white/10 text-xs font-bold text-white">
                  <span className="h-2 w-2 rounded-full bg-[#4ADE80] animate-ping" />
                  <span>Printing...</span>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handlePrintAgain}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-3 text-xs font-bold text-white hover:bg-white/15 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Print again
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePrint}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-extrabold text-[#0F172A] hover:bg-[#FFC107] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Save / Print
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Clean Print-Only Receipt (so Save / Print exports ONLY the thermal receipt!) */}
      <div id="hb-printable-receipt" className="hidden font-mono text-black bg-white">
        <div style={{ textAlign: 'center', borderBottom: '1px dashed #333', paddingBottom: '10px' }}>
          <div style={{ fontSize: '15px', fontWeight: 800, letterSpacing: '2px' }}>HB FAST FOOD &amp; ICE BAR</div>
          <div style={{ fontSize: '10px', marginTop: '2px' }}>Faisalabad · Ph: 03044930444</div>
          <div style={{ fontSize: '11px', marginTop: '6px' }}>ORDER #{orderLabel}</div>
          <div style={{ fontSize: '11px' }}>{selectedOrder.customerName}</div>
          <div style={{ fontSize: '10px', color: '#444' }}>{selectedOrder.date}</div>
        </div>
        <div style={{ padding: '10px 0', borderBottom: '1px dashed #333', fontSize: '11px' }}>
          {selectedOrder.items.map((it, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span>{it.quantity}× {it.name}</span>
              <span>${(it.price * it.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div style={{ padding: '8px 0', borderBottom: '1px dashed #333', fontSize: '11px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Subtotal</span>
            <span>${selectedOrder.subtotal.toFixed(2)}</span>
          </div>
          {selectedOrder.discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Discount</span>
              <span>-${selectedOrder.discount.toFixed(2)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Delivery</span>
            <span>{selectedOrder.deliveryFee === 0 ? 'FREE' : `$${selectedOrder.deliveryFee.toFixed(2)}`}</span>
          </div>
        </div>
        <div style={{ paddingTop: '8px', fontSize: '13px', fontWeight: 800, display: 'flex', justifyContent: 'space-between' }}>
          <span>TOTAL ({selectedOrder.paymentMethod})</span>
          <span>${selectedOrder.total.toFixed(2)}</span>
        </div>
        <div style={{ marginTop: '14px', textAlign: 'center', fontSize: '10px' }}>
          <div>Thank you, {firstName}!</div>
          <div style={{ marginTop: '2px' }}>asadshahnawaz117@gmail.com</div>
        </div>
      </div>
    </div>
  );
}
