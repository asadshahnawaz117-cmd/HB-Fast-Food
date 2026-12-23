import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type {
  CartItem,
  ContactMessage,
  MenuCategory,
  MenuItem,
  OrderRecord,
  PageRoute,
  UserProfile,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer, computeCartTotals } from './components/CartDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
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
};

function readRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (VALID_ROUTES.includes(raw as PageRoute)) {
    return raw as PageRoute;
  }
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
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => readRouteFromHash());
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
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadStorage<'light' | 'dark'>('hbfoods_theme', 'light')
  );

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(readRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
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

  const navigate = (page: PageRoute, category?: MenuCategory) => {
    if (category) {
      setMenuCategory(category);
    }
    const targetHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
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
    setCart([]);
    setPromoCode('');
    showToast(`Order #${order.id} placed successfully`);
    return order;
  };

  const handleSendMessage = (msg: Omit<ContactMessage, 'id' | 'date'>) => {
    const record: ContactMessage = {
      ...msg,
      id: String(Date.now()),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
    setMessages((prev) => [record, ...prev]);
    showToast('Message sent to HB Fast Food & Ice Bar');
  };

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    showToast(`Aap ki website ${profile.name} ke naam se sign in ho gayi hai!`);
  };

  const handleLogout = () => {
    setUser(null);
    showToast('Signed out');
  };

  const cartCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF5EE] text-[#1A120A]">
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
          <ContactPage messages={messages} onSendMessage={handleSendMessage} />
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
