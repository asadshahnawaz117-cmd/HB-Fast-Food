import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type {
  CartItem,
  ContactMessage,
  CustomerSignInRecord,
  MenuCategory,
  MenuItem,
  OrderRecord,
  PageRoute,
  SiteVisitRecord,
  UserProfile,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer, computeCartTotals } from './components/CartDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { InstallAppBanner } from './components/InstallAppBanner';
import { ProductDetailModal } from './components/ProductDetailModal';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { CombosPage } from './pages/CombosPage';
import { OffersPage } from './pages/OffersPage';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { OrderOnlinePage } from './pages/OrderOnlinePage';
import { AuthPage } from './pages/AuthPage';
import { CustomerPage } from './pages/CustomerPage';
import { BackendPasswordGate } from './components/BackendPasswordGate';
import { CursorSpotlight } from './components/CursorSpotlight';
import { WebsiteIntroOverlay } from './components/WebsiteIntroOverlay';
import {
  clearAllCloudSignIns,
  clearAllCloudVisits,
  deleteCloudSignIn,
  fetchCloudSignIns,
  fetchCloudVisits,
  recordCloudSignIn,
  recordCloudVisit,
} from './services/customerActivity';
import {
  deleteCloudMessage,
  deleteCloudOrder,
  fetchCloudMessages,
  fetchCloudOrders,
  saveCloudMessage,
  saveCloudOrder,
  subscribeToStoreChanges,
  updateCloudOrderStatus,
} from './services/supabaseStore';
import { useStore } from './context/StoreContext';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'menu',
  'combos',
  'offers',
  'about',
  'blog',
  'contact',
  'order',
  'login',
  'customer',
  'backand',
];

const PAGE_TITLES: Record<PageRoute, string> = {
  home: 'HB Fast Food & Ice Bar',
  menu: 'Menu | HB Fast Food & Ice Bar',
  combos: 'Combos & Deals | HB Fast Food & Ice Bar',
  offers: 'Special Offers | HB Fast Food & Ice Bar',
  about: 'About Us | HB Fast Food & Ice Bar',
  blog: 'Our Blog | HB Fast Food & Ice Bar',
  contact: 'Contact Us | HB Fast Food & Ice Bar',
  order: 'Order Online | HB Fast Food & Ice Bar',
  login: 'Login / Register | HB Fast Food & Ice Bar',
  customer: 'Customer | HB Fast Food & Ice Bar',
  backand: 'Backend | HB Fast Food & Ice Bar',
};

function detectDeviceType(): 'Mobile' | 'Computer' {
  if (typeof window === 'undefined') return 'Computer';
  return window.innerWidth < 768 || /android|iphone|ipad|ipod/i.test(navigator.userAgent)
    ? 'Mobile'
    : 'Computer';
}

function formatNow(): string {
  return new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function normalizeRouteToken(raw: string): PageRoute | null {
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, '').split('?')[0].toLowerCase();
  if (cleaned === 'backand' || cleaned === 'backend') {
    return 'backand';
  }
  if (VALID_ROUTES.includes(cleaned as PageRoute)) {
    return cleaned as PageRoute;
  }
  return null;
}

function readRouteFromLocation(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const fromPath = normalizeRouteToken(window.location.pathname);
  if (fromPath) return fromPath;
  const rawHash = window.location.hash.replace(/^#\/?/, '');
  const fromHash = normalizeRouteToken(rawHash);
  if (fromHash) return fromHash;
  return 'home';
}

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const { cloudNeedsSql: storeNeedsSql, refreshStore } = useStore();
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => readRouteFromLocation());
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (readRouteFromLocation() === 'backand') return false;
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('install') === '1') {
      return false;
    }
    return true;
  });
  const [backendToken, setBackendToken] = useState<string | null>(null);
  const [menuCategory, setMenuCategory] = useState<MenuCategory>('All Items');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('hbfoods_cart', []));
  const [favorites, setFavorites] = useState<string[]>(() => loadStorage('hbfoods_favorites', []));
  const [promoCode, setPromoCode] = useState<string>(() => loadStorage('hbfoods_promo', ''));
  const [user, setUser] = useState<UserProfile | null>(() => loadStorage('hbfoods_user', null));
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadStorage('hbfoods_orders', []));
  const [messages, setMessages] = useState<ContactMessage[]>(() => loadStorage('hbfoods_messages', []));
  const [customers, setCustomers] = useState<CustomerSignInRecord[]>(() => {
    const saved = loadStorage<CustomerSignInRecord[]>('hbfoods_customers', []);
    if (saved.length > 0) return saved;
    const existingUser = loadStorage<UserProfile | null>('hbfoods_user', null);
    if (existingUser) {
      return [
        {
          id: String(Date.now()),
          name: existingUser.name,
          email: existingUser.email,
          signedInAt: formatNow(),
          device: detectDeviceType(),
        },
      ];
    }
    return [];
  });
  const [visits, setVisits] = useState<SiteVisitRecord[]>(() => loadStorage('hbfoods_visits', []));
  const [cloudNeedsSql, setCloudNeedsSql] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadStorage<'light' | 'dark'>('hbfoods_theme', 'light')
  );

  const revokeBackendToken = (token: string | null) => {
    if (!token) return;
    void fetch('/api/backend/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }).catch(() => {});
  };

  useEffect(() => {
    const onLocationChange = () => {
      const next = readRouteFromLocation();
      setCurrentPage((prev) => {
        if (prev === 'backand' && next !== 'backand') {
          setBackendToken((tok) => {
            revokeBackendToken(tok);
            return null;
          });
        }
        return next;
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage];
  }, [currentPage]);

  useEffect(() => {
    localStorage.setItem('hbfoods_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('hbfoods_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('hbfoods_promo', JSON.stringify(promoCode));
  }, [promoCode]);

  useEffect(() => {
    localStorage.setItem('hbfoods_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('hbfoods_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('hbfoods_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('hbfoods_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('hbfoods_visits', JSON.stringify(visits));
  }, [visits]);

  const syncFromCloud = async () => {
    setCloudSyncing(true);
    try {
      const [signInsRes, visitsRes, ordersRes, messagesRes] = await Promise.all([
        fetchCloudSignIns(),
        fetchCloudVisits(),
        fetchCloudOrders(),
        fetchCloudMessages(),
      ]);

      if (
        signInsRes.needsSqlSetup ||
        visitsRes.needsSqlSetup ||
        ordersRes.needsSqlSetup ||
        messagesRes.needsSqlSetup
      ) {
        setCloudNeedsSql(true);
      } else if (signInsRes.ok || visitsRes.ok || ordersRes.ok || messagesRes.ok) {
        setCloudNeedsSql(false);
      }

      if (signInsRes.ok) {
        setCustomers(signInsRes.data);
      }
      if (visitsRes.ok) {
        setVisits(visitsRes.data);
      }
      if (ordersRes.ok) {
        setOrders(ordersRes.data);
      }
      if (messagesRes.ok) {
        setMessages(messagesRes.data);
      }
    } finally {
      setCloudSyncing(false);
    }
  };

  useEffect(() => {
    void syncFromCloud();
    const unsubscribe = subscribeToStoreChanges(() => {
      void syncFromCloud();
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const device = detectDeviceType();
    const entry: SiteVisitRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      page: currentPage,
      visitedAt: formatNow(),
      device,
    };
    setVisits((prev) => [entry, ...prev].slice(0, 100));
    void recordCloudVisit({ page: currentPage, device });
  }, [currentPage]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('hbfoods_theme', JSON.stringify(theme));
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  const lockBackendAndExit = (target?: PageRoute) => {
    setBackendToken((tok) => {
      revokeBackendToken(tok);
      return null;
    });
    if (target) {
      navigate(target);
    }
  };

  const navigate = (page: PageRoute, category?: MenuCategory) => {
    if (category) {
      setMenuCategory(category);
    }
    if (page !== 'backand' && backendToken) {
      revokeBackendToken(backendToken);
      setBackendToken(null);
    }
    if (page === 'backand') {
      if (window.location.pathname !== '/backand' || window.location.hash) {
        window.history.pushState({}, '', '/backand');
      }
    } else {
      const targetHash = page === 'home' ? '#/' : `#/${page}`;
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', `/${targetHash}`);
      } else if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAddToCart = (item: MenuItem, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.item.id === item.id);
      if (existing) {
        return prev.map((ci) =>
          ci.item.id === item.id ? { ...ci, quantity: ci.quantity + quantity } : ci
        );
      }
      return [...prev, { item, quantity }];
    });
    showToast(`Added ${item.name} to cart`);
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) =>
          ci.item.id === itemId ? { ...ci, quantity: ci.quantity + delta } : ci
        )
        .filter((ci) => ci.quantity > 0)
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prev) => prev.filter((ci) => ci.item.id !== itemId));
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    setMenuCategory('All Items');
    navigate('menu');
  };

  const handleApplyPromo = (code: string) => {
    setPromoCode(code.trim().toUpperCase());
    if (code.trim()) {
      showToast(`Promo code ${code.trim().toUpperCase()} applied`);
    }
  };

  const handlePlaceOrder = (details: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: 'COD' | 'Card';
  }): OrderRecord => {
    const totals = computeCartTotals(cart, promoCode);
    const order: OrderRecord = {
      id: String(Math.floor(1000 + Math.random() * 9000)),
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      items: cart.map((ci) => ({
        name: ci.item.name,
        quantity: ci.quantity,
        price: ci.item.price,
      })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      paymentMethod: details.paymentMethod,
      address: details.address,
      phone: details.phone,
      customerName: details.customerName,
      status: 'Confirmed',
    };
    setOrders((prev) => [order, ...prev]);
    void saveCloudOrder(order);
    setCart([]);
    setPromoCode('');
    showToast(`Order #${order.id} placed successfully`);
    return order;
  };

  const handleUpdateOrderStatus = (id: string, status: OrderRecord['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    void updateCloudOrderStatus(id, status);
    showToast(`Order #${id} updated to ${status}`);
  };

  const handleDeleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
    void deleteCloudOrder(id);
    showToast(`Order #${id} deleted`);
  };

  const handleSendMessage = (msg: Omit<ContactMessage, 'id' | 'date'>) => {
    const record: ContactMessage = {
      ...msg,
      id: String(Date.now()),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
    setMessages((prev) => [record, ...prev]);
    void saveCloudMessage(record);
    showToast('Message sent to HB Fast Food & Ice Bar');
  };

  const handleDeleteMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    void deleteCloudMessage(id);
    showToast('Message deleted');
  };

  const handleDeleteSignIn = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    void deleteCloudSignIn(id);
    showToast('Sign-in record deleted');
  };

  const handleClearCustomers = () => {
    setCustomers([]);
    void clearAllCloudSignIns();
    showToast('All sign-in records cleared');
  };

  const handleClearVisits = () => {
    setVisits([]);
    void clearAllCloudVisits();
    showToast('All visit records cleared');
  };

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    const device = detectDeviceType();
    const record: CustomerSignInRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: profile.name,
      email: profile.email,
      signedInAt: formatNow(),
      device,
    };
    setCustomers((prev) => [record, ...prev].slice(0, 100));
    void recordCloudSignIn({ name: profile.name, email: profile.email, device }).then((saved) => {
      if (saved) {
        void syncFromCloud();
      }
    });
    showToast(`Aap ki website ${profile.name} ke naam se sign in ho gayi hai!`);
  };

  const handleLogout = () => {
    setUser(null);
    showToast('Signed out');
  };

  const cartCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);
  const isBackendLocked = currentPage === 'backand' && !backendToken;

  if (isBackendLocked) {
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#0C0805] text-[#FAF5EE]">
        <BackendPasswordGate
          onUnlocked={(token) => {
            setBackendToken(token);
            showToast('Backend unlock ho gaya!');
          }}
          onNavigate={navigate}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-toast fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#120C07] border border-[#FFC107]/60 px-4 py-2.5 text-xs font-bold text-[#FAF5EE] shadow-2xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#FFC107] shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#FAF5EE] text-[#1A120A]">
      {showIntro && <WebsiteIntroOverlay onComplete={() => setShowIntro(false)} />}
      <CursorSpotlight />
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onOpenItem={setDetailItem}
        user={user}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1">
        <div key={currentPage} className="animate-page-enter">
          {currentPage === 'home' && (
          <HomePage
            onNavigate={navigate}
            onAddToCart={(item) => handleAddToCart(item, 1)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={setDetailItem}
            introFinished={!showIntro}
          />
        )}
        {currentPage === 'menu' && (
          <MenuPage
            activeCategory={menuCategory}
            onCategoryChange={setMenuCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAddToCart={(item) => handleAddToCart(item, 1)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={setDetailItem}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'combos' && (
          <CombosPage
            onAddToCart={(item) => handleAddToCart(item, 1)}
            onNavigate={navigate}
            onOpenDetail={setDetailItem}
          />
        )}
        {currentPage === 'offers' && (
          <OffersPage
            onAddToCart={(item) => handleAddToCart(item, 1)}
            onApplyPromo={handleApplyPromo}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}
        {currentPage === 'blog' && <BlogPage />}
        {currentPage === 'contact' && (
          <ContactPage
            messages={messages}
            onSendMessage={handleSendMessage}
            onDeleteMessage={handleDeleteMessage}
          />
        )}
        {currentPage === 'order' && (
          <OrderOnlinePage
            cart={cart}
            promoCode={promoCode}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onAddToCart={(item) => handleAddToCart(item, 1)}
            onPlaceOrder={handlePlaceOrder}
            orders={orders}
            user={user}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'login' && (
          <AuthPage
            user={user}
            onLogin={handleLogin}
            onLogout={handleLogout}
            orders={orders}
            onNavigate={navigate}
          />
        )}
        {(currentPage === 'customer' || (currentPage === 'backand' && backendToken)) && (
          <CustomerPage
            mode={currentPage === 'backand' ? 'backend' : 'customer'}
            customers={customers}
            visits={visits}
            orders={orders}
            messages={messages}
            ordersCount={orders.length}
            cloudNeedsSql={cloudNeedsSql || storeNeedsSql}
            cloudSyncing={cloudSyncing}
            onRefreshCloud={() => {
              void syncFromCloud();
              void refreshStore();
            }}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onDeleteMessage={handleDeleteMessage}
            onDeleteSignIn={handleDeleteSignIn}
            onClearCustomers={handleClearCustomers}
            onClearVisits={handleClearVisits}
            onNavigate={navigate}
            onShowToast={showToast}
            onLock={currentPage === 'backand' ? () => lockBackendAndExit() : undefined}
          />
        )}
        </div>
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        promoCode={promoCode}
        onApplyPromo={handleApplyPromo}
        onNavigate={navigate}
      />

      <ProductDetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        isFavorite={detailItem ? favorites.includes(detailItem.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
      />

      <OfflineIndicator />
      <InstallAppBanner />

      {/* Subtle feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#120C07] border border-[#FFC107]/60 px-4 py-2.5 text-xs font-bold text-[#FAF5EE] shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#FFC107] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
