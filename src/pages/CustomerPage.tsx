import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Database,
  Eye,
  Lock,
  Mail,
  MessageSquare,
  Monitor,
  Pencil,
  Plus,
  RefreshCw,
  Reply,
  Save,
  Search,
  Settings,
  ShoppingBag,
  Smartphone,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/storeData';
import type {
  ContactMessage,
  CustomerSignInRecord,
  MenuCategory,
  MenuItem,
  OrderRecord,
  PageRoute,
  SiteVisitRecord,
} from '../types';
import { useStore } from '../context/StoreContext';
import { buildFullSupabaseSql } from '../services/supabaseStore';
import { SafeImage } from '../components/SafeImage';

interface CustomerPageProps {
  mode?: 'customer' | 'backend';
  customers: CustomerSignInRecord[];
  visits: SiteVisitRecord[];
  orders: OrderRecord[];
  messages: ContactMessage[];
  ordersCount: number;
  cloudNeedsSql: boolean;
  cloudSyncing: boolean;
  onRefreshCloud: () => void;
  onUpdateOrderStatus: (id: string, status: OrderRecord['status']) => void;
  onDeleteOrder: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  onDeleteSignIn: (id: string) => void;
  onClearCustomers: () => void;
  onClearVisits: () => void;
  onNavigate: (page: PageRoute) => void;
  onShowToast: (msg: string) => void;
  onLock?: () => void;
}

type ActiveTab = 'messages' | 'orders' | 'signins' | 'visits' | 'menu' | 'shop';

const EDITABLE_CATEGORIES: Exclude<MenuCategory, 'All Items'>[] = [
  'Burgers',
  'Shawarma',
  'BBQ & Snacks',
  'Ice Bar & Shakes',
  'Chaat & Desserts',
  'Combos',
];

const EMPTY_FORM: {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All Items'>;
  price: string;
  originalPrice: string;
  description: string;
  image: string;
  prepTime: string;
  calories: string;
  badge: string;
  isSignature: boolean;
} = {
  id: '',
  name: '',
  category: 'Burgers',
  price: '5.99',
  originalPrice: '',
  description: '',
  image: ASSETS.burgerFeast,
  prepTime: '15 min',
  calories: '480 kcal',
  badge: '',
  isSignature: true,
};

export function CustomerPage({
  mode = 'customer',
  customers,
  visits,
  orders,
  messages,
  ordersCount,
  cloudNeedsSql,
  cloudSyncing,
  onRefreshCloud,
  onUpdateOrderStatus,
  onDeleteOrder,
  onDeleteMessage,
  onDeleteSignIn,
  onClearCustomers,
  onClearVisits,
  onNavigate,
  onShowToast,
  onLock,
}: CustomerPageProps) {
  const isBackend = mode === 'backend';
  const {
    menuItems,
    shopSettings,
    cloudConnected,
    upsertMenuItem,
    removeMenuItem,
    seedDefaultMenu,
    updateShopSettings,
  } = useStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>(isBackend ? 'messages' : 'signins');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setActiveTab((prev) => {
      if (!isBackend && prev !== 'signins' && prev !== 'visits') {
        return 'signins';
      }
      if (isBackend && prev === 'signins') {
        return 'messages';
      }
      return prev;
    });
  }, [isBackend]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [seedingMenu, setSeedingMenu] = useState(false);

  // Menu editor state
  const [editingItem, setEditingItem] = useState<typeof EMPTY_FORM | null>(null);
  const [savingMenu, setSavingMenu] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Shop settings editor state
  const [phoneDisplay, setPhoneDisplay] = useState(shopSettings.phoneDisplay);
  const [shopEmail, setShopEmail] = useState(shopSettings.email);
  const [location, setLocation] = useState(shopSettings.location);
  const [hoursSummary, setHoursSummary] = useState(shopSettings.hoursSummary);
  const [announcement, setAnnouncement] = useState(shopSettings.announcement);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setPhoneDisplay(shopSettings.phoneDisplay);
    setShopEmail(shopSettings.email);
    setLocation(shopSettings.location);
    setHoursSummary(shopSettings.hoursSummary);
    setAnnouncement(shopSettings.announcement);
  }, [shopSettings]);

  const handleCopySql = async () => {
    try {
      const sql = buildFullSupabaseSql(menuItems, shopSettings);
      await navigator.clipboard.writeText(sql);
      setCopiedSql(true);
      onShowToast('Supabase SQL copy ho gaya!');
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      onShowToast('Copy block hai, dobara try karein.');
    }
  };

  const handleSeedMenu = async () => {
    setSeedingMenu(true);
    const ok = await seedDefaultMenu();
    setSeedingMenu(false);
    onShowToast(
      ok
        ? 'Saare Menu items Supabase par upload ho gaye!'
        : 'Menu upload nahi hua, pehle SQL Run check karein.'
    );
  };

  const uniqueEmails = useMemo(() => {
    return new Set(customers.map((c) => c.email.trim().toLowerCase())).size;
  }, [customers]);

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
    );
  }, [messages, search]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.device.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return visits;
    return visits.filter(
      (v) =>
        v.page.toLowerCase().includes(q) ||
        v.device.toLowerCase().includes(q) ||
        v.visitedAt.toLowerCase().includes(q)
    );
  }, [visits, search]);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
  }, [menuItems, search]);

  const handleConfirmClear = () => {
    if (activeTab === 'signins') {
      onClearCustomers();
    } else if (activeTab === 'visits') {
      onClearVisits();
    }
    setConfirmClear(false);
  };

  const openEditItem = (item: MenuItem) => {
    setEditingItem({
      id: item.id,
      name: item.name,
      category: item.category,
      price: String(item.price),
      originalPrice: item.originalPrice !== undefined ? String(item.originalPrice) : '',
      description: item.description,
      image: item.image,
      prepTime: item.prepTime,
      calories: item.calories,
      badge: item.badge ?? '',
      isSignature: Boolean(item.isSignature),
    });
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;
    const priceNum = Number.parseFloat(editingItem.price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      onShowToast('Sahi price likhein.');
      return;
    }
    const origNum = editingItem.originalPrice.trim()
      ? Number.parseFloat(editingItem.originalPrice)
      : undefined;

    const existing = menuItems.find((m) => m.id === editingItem.id);
    const id =
      editingItem.id ||
      editingItem.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      `item-${Date.now()}`;

    const item: MenuItem = {
      id,
      name: editingItem.name.trim(),
      category: editingItem.category,
      price: priceNum,
      originalPrice: origNum && Number.isFinite(origNum) ? origNum : undefined,
      rating: existing?.rating ?? 4.9,
      reviews: existing?.reviews ?? 12,
      description: editingItem.description.trim() || 'Freshly prepared at HB Fast Food & Ice Bar.',
      image: editingItem.image.trim() || ASSETS.burgerFeast,
      imagePosition: existing?.imagePosition,
      prepTime: editingItem.prepTime.trim() || '15 min',
      calories: editingItem.calories.trim() || '450 kcal',
      isSignature: editingItem.isSignature,
      badge: editingItem.badge.trim() || undefined,
      includes: existing?.includes,
    };

    setSavingMenu(true);
    const savedCloud = await upsertMenuItem(item);
    setSavingMenu(false);
    setEditingItem(null);
    onShowToast(
      savedCloud
        ? `"${item.name}" Supabase par save ho gaya — sab emails/devices par live hai!`
        : `"${item.name}" locally save hua.`
    );
  };

  const handleDeleteMenu = async (id: string) => {
    const removedCloud = await removeMenuItem(id);
    setDeleteConfirmId(null);
    onShowToast(
      removedCloud
        ? 'Item Supabase se delete ho gaya — sab devices par update ho gaya!'
        : 'Item locally remove hua.'
    );
  };

  const handleSaveShopSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    const savedCloud = await updateShopSettings({
      phoneDisplay: phoneDisplay.trim() || '03044930444',
      email: shopEmail.trim() || 'asadshahnawaz117@gmail.com',
      location: location.trim() || 'Faisalabad, Pakistan',
      hoursSummary: hoursSummary.trim() || 'Mon–Sat: 2–11:30 PM · Sun: 3–11:30 PM',
      announcement: announcement.trim(),
    });
    setSavingSettings(false);
    onShowToast(
      savedCloud
        ? 'Shop Info live update ho gayi — sab emails aur phones par show hogi!'
        : 'Shop Info locally save hui.'
    );
  };

  const TABS: { id: ActiveTab; label: string; icon: typeof Users }[] = isBackend
    ? [
        { id: 'messages', label: `Messages (${messages.length})`, icon: MessageSquare },
        { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
        { id: 'signins', label: `Sign-Ins (${customers.length})`, icon: UserCheck },
        { id: 'visits', label: `Visits (${visits.length})`, icon: Eye },
        { id: 'menu', label: `Manage Menu (${menuItems.length})`, icon: Utensils },
        { id: 'shop', label: 'Shop Info', icon: Settings },
      ]
    : [
        { id: 'signins', label: `Sign-Ins (${customers.length})`, icon: UserCheck },
        { id: 'visits', label: `Visits (${visits.length})`, icon: Eye },
      ];

  return (
    <div className="bg-[#FAF5EE] min-h-[78vh]">
      {/* Dark-Gold Hero Banner */}
      <section className="bg-[#0C0805] text-[#FAF5EE] border-b border-[#FFC107]/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFC107]">
                {isBackend
                  ? 'HB Fast Food & Ice Bar · Supabase Backend'
                  : 'HB Fast Food & Ice Bar · Customer Activity'}
              </p>
              <h1 className="mt-1 font-display italic text-4xl sm:text-5xl font-extrabold text-white">
                {isBackend ? 'Backend Control' : 'Customer Activity'}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#D6C7B6]">
                {isBackend
                  ? 'Aap ke saare Supabase Messages, Orders, Sign-Ins, Website Visits, Menu items, aur Shop Info yahan live connected hain — kuch bhi edit ya delete karein ge to sab emails aur phones par foran update hoga.'
                  : 'Yahan aap live Website Sign-Ins aur Customer Visits dekh sakte hain.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRefreshCloud}
                disabled={cloudSyncing}
                className="inline-flex items-center gap-2 rounded-full border border-[#FFC107]/50 bg-[#1C140D] px-4 py-2.5 text-xs font-extrabold text-[#FFC107] hover:bg-[#FFC107] hover:text-[#1A120A] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
                {cloudSyncing ? 'Syncing...' : 'Refresh'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-5 py-2.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors cursor-pointer"
              >
                <UserCheck className="h-4 w-4" />
                Sign In Page
              </button>
              {onLock && (
                <button
                  type="button"
                  onClick={onLock}
                  className="inline-flex items-center gap-2 rounded-full border border-[#EF4444]/60 bg-[#EF4444]/15 px-4 py-2.5 text-xs font-extrabold text-[#FCA5A5] hover:bg-[#EF4444] hover:text-white transition-colors cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Lock
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
        {/* 1-Time Supabase SQL Setup Callout */}
        {isBackend && cloudNeedsSql && (
          <div className="rounded-3xl border border-[#FFC107]/50 bg-[#140E09] p-5 sm:p-6 text-[#FAF5EE] shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFC107]/20 text-[#FFC107]">
                  <Database className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#FFC107]">
                    Supabase Table Setup (1-Time)
                  </h2>
                  <p className="mt-1 text-xs text-[#D6C7B6] max-w-2xl leading-relaxed">
                    <strong>Copy Full SQL</strong> dabayein → Supabase Dashboard →{' '}
                    <strong>SQL Editor</strong> → Paste → <strong>Run</strong>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC107] px-4 py-2 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors cursor-pointer shrink-0"
              >
                {copiedSql ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedSql ? 'SQL Copied!' : 'Copy Full SQL'}
              </button>
            </div>
          </div>
        )}

        {/* KPI Summary Cards */}
        <div className={`grid grid-cols-2 ${isBackend ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-3 sm:gap-4`}>
          {isBackend && (
            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className="rounded-2xl bg-white border border-[#E7DAC6] p-4 sm:p-5 text-left shadow-sm hover:border-[#FFC107] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#6B5C4D]">Messages</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
                  <MessageSquare className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
                {messages.length}
              </p>
            </button>
          )}

          {isBackend ? (
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="rounded-2xl bg-white border border-[#E7DAC6] p-4 sm:p-5 text-left shadow-sm hover:border-[#FFC107] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#6B5C4D]">Orders</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#D62018]">
                  <ShoppingBag className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
                {ordersCount}
              </p>
            </button>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E7DAC6] p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#6B5C4D]">Orders</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#D62018]">
                  <ShoppingBag className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
                {ordersCount}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('signins')}
            className="rounded-2xl bg-white border border-[#E7DAC6] p-4 sm:p-5 text-left shadow-sm hover:border-[#FFC107] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B5C4D]">Sign-Ins</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                <UserCheck className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
              {customers.length}
            </p>
          </button>

          <div className="rounded-2xl bg-white border border-[#E7DAC6] p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B5C4D]">Unique Emails</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                <Users className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
              {uniqueEmails}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('visits')}
            className="col-span-2 lg:col-span-1 rounded-2xl bg-white border border-[#E7DAC6] p-4 sm:p-5 text-left shadow-sm hover:border-[#FFC107] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B5C4D]">Visits</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
                <Eye className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1A120A] tabular-nums">
              {visits.length}
            </p>
          </button>
        </div>

        {/* Main Records & Backend Control Card */}
        <div className="rounded-3xl bg-white border border-[#E7DAC6] p-5 sm:p-7 shadow-sm">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[#F2E9DB] p-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setConfirmClear(false);
                      setDeleteConfirmId(null);
                      setSearch('');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FFC107] text-[#1A120A] shadow-sm'
                        : 'text-[#4A3B2D] hover:text-[#1A120A]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {cloudConnected && !cloudNeedsSql && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-extrabold text-[#15803D]">
                <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                Supabase Live Sync
              </span>
            )}
          </div>

          {/* Search & Actions Bar for list tabs */}
          {(activeTab === 'messages' ||
            activeTab === 'signins' ||
            activeTab === 'visits' ||
            activeTab === 'menu') && (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                <Search className="h-4 w-4 text-[#8A7B6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    activeTab === 'messages'
                      ? 'Search messages or email...'
                      : activeTab === 'signins'
                        ? 'Search name or email...'
                        : activeTab === 'visits'
                          ? 'Search page or device...'
                          : 'Search menu items...'
                  }
                  className="h-10 w-full rounded-full border border-[#DFD2BD] bg-[#FAF5EE] pl-9 pr-4 text-xs text-[#1A120A] focus:border-[#FFC107] focus:outline-none"
                />
              </div>

              {activeTab === 'menu' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSeedMenu()}
                    disabled={seedingMenu}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#1D9E5C]/60 bg-[#DCFCE7] px-4 text-xs font-extrabold text-[#15803D] hover:bg-[#1D9E5C] hover:text-white transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {seedingMenu ? 'Syncing Menu...' : 'Sync Menu to Cloud'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...EMPTY_FORM })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#FFC107] px-4 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add New Dish
                  </button>
                </div>
              ) : (
                isBackend &&
                activeTab !== 'messages' &&
                (activeTab === 'signins' ? customers.length > 0 : visits.length > 0) &&
                (confirmClear ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleConfirmClear}
                      className="rounded-full bg-[#D62018] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      Confirm Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-full border border-[#DFD2BD] px-3 py-2 text-xs font-bold text-[#4A3B2D] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DFD2BD] px-3.5 text-xs font-bold text-[#6B5C4D] hover:border-[#D62018] hover:text-[#D62018] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear All
                  </button>
                ))
              )}
            </div>
          )}

          {/* TAB 0: Contact Messages (live from Supabase contact_messages) */}
          {isBackend && activeTab === 'messages' &&
            (filteredMessages.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF5EE] border border-dashed border-[#DFD2BD] py-12 px-4 text-center">
                <MessageSquare className="mx-auto h-9 w-9 text-[#C27803]/70 mb-2" />
                <p className="text-sm font-bold text-[#1A120A]">Abhi koi Contact Message nahi hai.</p>
                <p className="mt-1 text-xs text-[#6B5C4D]">
                  Jab koi Contact page se message bhejega, woh seedha yahan show hoga.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-2xl border border-[#E7DAC6] bg-[#FAF5EE] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFC107] text-xs font-extrabold uppercase text-[#1A120A]">
                          {msg.name.slice(0, 1)}
                        </span>
                        <span className="text-sm font-extrabold text-[#1A120A]">{msg.name}</span>
                        <span className="text-xs text-[#6B5C4D]">· {msg.date}</span>
                      </div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-all">{msg.email}</span>
                      </p>
                      <p className="rounded-xl bg-white border border-[#EFE5D5] p-3 text-sm text-[#1A120A] leading-relaxed">
                        {msg.message}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent(
                          'Reply from HB Fast Food & Ice Bar'
                        )}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1A120A] px-3.5 py-2 text-xs font-bold text-[#FFC107] hover:bg-[#2E2115] transition-colors"
                      >
                        <Reply className="h-3.5 w-3.5" />
                        Reply
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteMessage(msg.id)}
                        aria-label={`Delete message from ${msg.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#DFD2BD] text-[#6B5C4D] hover:border-[#D62018] hover:text-[#D62018] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}

          {/* TAB 1: Sign-In Customers */}
          {activeTab === 'signins' &&
            (filteredCustomers.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF5EE] border border-dashed border-[#DFD2BD] py-12 px-4 text-center">
                <Users className="mx-auto h-9 w-9 text-[#C27803]/70 mb-2" />
                <p className="text-sm font-bold text-[#1A120A]">Abhi koi Sign-In record nahi hai.</p>
                <p className="mt-1 text-xs text-[#6B5C4D]">
                  Jab koi Name aur Email se Sign In karega, uska record yahan show hoga.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EFE5D5] text-xs font-extrabold uppercase tracking-wider text-[#6B5C4D]">
                      <th className="py-3 pr-4">Customer Name</th>
                      <th className="py-3 pr-4">Email Address</th>
                      <th className="py-3 pr-4">Device</th>
                      <th className="py-3 pr-4">Signed In Time</th>
                      {isBackend && <th className="py-3 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E8DC]">
                    {filteredCustomers.map((c) => (
                      <tr key={c.id} className="hover:bg-[#FAF5EE] transition-colors">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFC107] text-xs font-extrabold uppercase text-[#1A120A]">
                              {c.name.slice(0, 1)}
                            </span>
                            <span className="font-bold text-[#1A120A]">{c.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="inline-flex items-center gap-1.5 text-[#4A3B2D]">
                            <Mail className="h-3.5 w-3.5 text-[#C27803] shrink-0" />
                            <span>{c.email}</span>
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F2E9DB] px-2.5 py-1 text-xs font-bold text-[#4A3B2D]">
                            {c.device === 'Mobile' ? (
                              <Smartphone className="h-3 w-3" />
                            ) : (
                              <Monitor className="h-3 w-3" />
                            )}
                            {c.device}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#6B5C4D] whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {c.signedInAt}
                          </span>
                        </td>
                        {isBackend && (
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteSignIn(c.id)}
                              aria-label={`Delete sign-in ${c.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#DFD2BD] text-[#6B5C4D] hover:border-[#D62018] hover:text-[#D62018] transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {/* TAB 2: Website Visits */}
          {activeTab === 'visits' &&
            (filteredVisits.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF5EE] border border-dashed border-[#DFD2BD] py-12 px-4 text-center">
                <Eye className="mx-auto h-9 w-9 text-[#C27803]/70 mb-2" />
                <p className="text-sm font-bold text-[#1A120A]">Abhi koi visit record nahi hai.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredVisits.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFE5D5] bg-[#FAF5EE] px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E7DAC6] text-[#15803D]">
                        {v.device === 'Mobile' ? (
                          <Smartphone className="h-4 w-4" />
                        ) : (
                          <Monitor className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#1A120A] capitalize truncate">
                          {v.page} Page
                        </p>
                        <p className="text-[11px] text-[#6B5C4D]">{v.device}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#6B5C4D] shrink-0 whitespace-nowrap">
                      {v.visitedAt}
                    </span>
                  </div>
                ))}
              </div>
            ))}

          {/* TAB 3: Orders Manager (Live Status Sync + Delete) */}
          {isBackend && activeTab === 'orders' &&
            (orders.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF5EE] border border-dashed border-[#DFD2BD] py-12 px-4 text-center">
                <ShoppingBag className="mx-auto h-9 w-9 text-[#C27803]/70 mb-2" />
                <p className="text-sm font-bold text-[#1A120A]">Abhi koi Order nahi aya.</p>
                <p className="mt-1 text-xs text-[#6B5C4D]">
                  Jab koi order place karega, uska status aap yahan se live update kar sakte hain.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[#E7DAC6] bg-[#FAF5EE] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#1A120A]">
                          Order #{order.id}
                        </span>
                        <span className="text-xs text-[#6B5C4D]">· {order.date}</span>
                        <span className="rounded-full bg-[#FFC107] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1A120A] tabular-nums">
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#3D3125]">
                        {order.customerName} · {order.phone} · {order.address}
                      </p>
                      <p className="text-xs text-[#6B5C4D]">
                        {order.items.map((it) => `${it.quantity}× ${it.name}`).join(', ')}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {(['Confirmed', 'Preparing', 'On the Way'] as OrderRecord['status'][]).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, st)}
                            className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                              order.status === st
                                ? 'bg-[#1A120A] text-[#FFC107]'
                                : 'bg-white border border-[#DFD2BD] text-[#4A3B2D] hover:border-[#FFC107]'
                            }`}
                          >
                            {st}
                          </button>
                        )
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order.id)}
                        aria-label={`Delete order ${order.id}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#DFD2BD] text-[#6B5C4D] hover:border-[#D62018] hover:text-[#D62018] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}

          {/* TAB 4: Live Menu & Prices Editor */}
          {isBackend && activeTab === 'menu' && (
            <div className="space-y-4">
              {editingItem && (
                <form
                  onSubmit={handleSaveMenu}
                  className="rounded-2xl border-2 border-[#FFC107] bg-[#FAF5EE] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-[#1A120A]">
                      {editingItem.id ? 'Edit Dish' : 'Add New Dish'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingItem(null)}
                      aria-label="Close dish editor"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#4A3B2D] hover:text-[#D62018] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <label className="block sm:col-span-2">
                      <span className="text-xs font-bold text-[#4A3B2D]">Dish Name</span>
                      <input
                        type="text"
                        required
                        value={editingItem.name}
                        onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                        placeholder="e.g. Double Zinger Burger"
                        className="mt-1 h-10 w-full rounded-xl border border-[#DFD2BD] bg-white px-3 text-xs text-[#1A120A]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-[#4A3B2D]">Category</span>
                      <select
                        value={editingItem.category}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            category: e.target.value as Exclude<MenuCategory, 'All Items'>,
                          })
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-[#DFD2BD] bg-white px-3 text-xs text-[#1A120A]"
                      >
                        {EDITABLE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-[#4A3B2D]">Price ($)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={editingItem.price}
                        onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[#DFD2BD] bg-white px-3 text-xs text-[#1A120A]"
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="text-xs font-bold text-[#4A3B2D]">Image URL / Path</span>
                      <input
                        type="text"
                        value={editingItem.image}
                        onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[#DFD2BD] bg-white px-3 text-xs text-[#1A120A]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-[#4A3B2D]">Old Price (Optional)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={editingItem.originalPrice}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, originalPrice: e.target.value })
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-[#DFD2BD] bg-white px-3 text-xs text-[#1A120A]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-[#4A3B2D]">Badge (Optional)</span>
                      <input
                        type="text"
                        value={editingItem.badge}
                        onChange={(e) => setEditingItem({ ...editingItem, badge: e.target.value })}
                        placeholder="Hot Deal"
                        className="mt-1 h-10 w-full rounded-xl border border-[#DFD2BD] bg-white px-3 text-xs text-[#1A120A]"
                      />
                    </label>
                    <label className="block sm:col-span-2 lg:col-span-3">
                      <span className="text-xs font-bold text-[#4A3B2D]">Description</span>
                      <input
                        type="text"
                        value={editingItem.description}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, description: e.target.value })
                        }
                        placeholder="Short tasty description..."
                        className="mt-1 h-10 w-full rounded-xl border border-[#DFD2BD] bg-white px-3 text-xs text-[#1A120A]"
                      />
                    </label>
                    <label className="flex items-center gap-2 pt-5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingItem.isSignature}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, isSignature: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#FFC107]"
                      />
                      <span className="text-xs font-bold text-[#1A120A]">Show on Home</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={savingMenu}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC107] px-5 py-2.5 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] cursor-pointer disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingMenu ? 'Saving...' : 'Save Live Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingItem(null)}
                      className="rounded-full border border-[#DFD2BD] px-4 py-2.5 text-xs font-bold text-[#4A3B2D] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredMenu.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#EFE5D5] bg-[#FAF5EE] p-3"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#1A120A]">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-[#1A120A] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#6B5C4D]">
                        {item.category} ·{' '}
                        <strong className="text-[#B45309] tabular-nums">
                          ${item.price.toFixed(2)}
                        </strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditItem(item)}
                        aria-label={`Edit ${item.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#DFD2BD] text-[#1A120A] hover:border-[#FFC107] hover:bg-[#FFC107] transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {deleteConfirmId === item.id ? (
                        <button
                          type="button"
                          onClick={() => void handleDeleteMenu(item.id)}
                          className="rounded-full bg-[#D62018] px-2.5 py-1.5 text-[10px] font-bold text-white cursor-pointer"
                        >
                          Delete?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#DFD2BD] text-[#6B5C4D] hover:border-[#D62018] hover:text-[#D62018] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Live Shop Info & Announcement Banner */}
          {isBackend && activeTab === 'shop' && (
            <form onSubmit={handleSaveShopSettings} className="max-w-2xl space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-bold text-[#4A3B2D]">Phone Number</span>
                  <input
                    type="text"
                    required
                    value={phoneDisplay}
                    onChange={(e) => setPhoneDisplay(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] px-3.5 text-sm text-[#1A120A]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-[#4A3B2D]">Contact Email</span>
                  <input
                    type="email"
                    required
                    value={shopEmail}
                    onChange={(e) => setShopEmail(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] px-3.5 text-sm text-[#1A120A]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-[#4A3B2D]">Location</span>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] px-3.5 text-sm text-[#1A120A]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-[#4A3B2D]">Delivery Hours Summary</span>
                  <input
                    type="text"
                    required
                    value={hoursSummary}
                    onChange={(e) => setHoursSummary(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] px-3.5 text-sm text-[#1A120A]"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-bold text-[#4A3B2D]">
                  Live Announcement Banner (Optional — top bar par sab ko dikhega)
                </span>
                <input
                  type="text"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder="e.g. Aaj Free Delivery hai — Call 03044930444!"
                  className="mt-1 h-11 w-full rounded-xl border border-[#DFD2BD] bg-[#FAF5EE] px-3.5 text-sm text-[#1A120A]"
                />
              </label>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-6 py-3 text-xs font-extrabold text-[#1A120A] hover:bg-[#F5B000] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingSettings ? 'Saving Live...' : 'Save & Publish Everywhere'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
