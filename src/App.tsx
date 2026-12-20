import { useEffect, useState } from 'react';
import { Layout, RoutePath } from './components/Layout';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { OrderFormSection } from './components/OrderFormSection';
import { HomePage } from './pages/HomePage';
import { TestiPage } from './pages/TestiPage';
import { LoycaPage } from './pages/LoycaPage';
import { AdminPage } from './pages/AdminPage';

const THEME_KEY = 'awi_theme_v1';
const CART_KEY = 'awi_cart_v1';

function parseHashRoute(): RoutePath {
  const raw = window.location.hash.replace(/^#/, '').split('?')[0] || '/';
  if (raw === '/order') return '/order';
  if (raw === '/testi') return '/testi';
  if (raw === '/loyca') return '/loyca';
  if (raw === '/admin') return '/admin';
  return '/';
}

function getInitialDark(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // ignore storage errors
  }
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() => parseHashRoute());
  const [isDark, setIsDark] = useState<boolean>(() => getInitialDark());
  const [cartItems, setCartItems] = useState<CartItem[]>(() => getInitialCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedQuickNote, setSelectedQuickNote] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  // Sync hash routing
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Sync dark class & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const navigate = (to: RoutePath) => {
    if (window.location.hash !== `#${to}`) {
      window.location.hash = `#${to}`;
    } else {
      setRoute(to);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const addToCart = (item: Omit<CartItem, 'qty'>) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === item.key);
      if (existing) {
        return prev.map((i) => (i.key === item.key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    showToast(`${item.productName} (${item.duration}) masuk keranjang!`);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCartItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const handleSelectOrderQuick = (
    productId: string,
    productName: string,
    groupName: string,
    duration: string,
    priceK: number
  ) => {
    const key = `${productId}__${groupName}__${duration}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) return prev;
      return [
        ...prev,
        {
          key,
          productId,
          productName,
          groupName,
          duration,
          price: Math.round(priceK * 1000),
          qty: 1,
        },
      ];
    });
    setSelectedQuickNote(`${productName} (${groupName} - ${duration})`);
    if (route === '/') {
      const el = document.getElementById('order-form-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/order');
    }
  };

  const handleGoToOrderForm = () => {
    if (route === '/') {
      const el = document.getElementById('order-form-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/order');
    }
  };

  const totalCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  return (
    <Layout
      route={route}
      navigate={navigate}
      isDark={isDark}
      onToggleTheme={() => setIsDark((d) => !d)}
      cartCount={totalCount}
      onOpenCart={() => setCartOpen(true)}
    >
      {route === '/' && (
        <HomePage
          cartItems={cartItems}
          onAddToCart={addToCart}
          onRemoveCartItem={removeCartItem}
          onOpenCart={() => setCartOpen(true)}
          onNavigateLoyca={() => navigate('/loyca')}
          onSelectOrderQuick={handleSelectOrderQuick}
          selectedQuickNote={selectedQuickNote}
        />
      )}

      {route === '/order' && (
        <OrderFormSection
          cartItems={cartItems}
          onRemoveCartItem={removeCartItem}
          onOpenCart={() => setCartOpen(true)}
          selectedQuickNote={selectedQuickNote}
        />
      )}

      {route === '/testi' && <TestiPage />}
      {route === '/loyca' && <LoycaPage />}
      {route === '/admin' && <AdminPage />}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={updateCartQty}
        onRemove={removeCartItem}
        onClear={clearCart}
        onGoToOrderForm={handleGoToOrderForm}
      />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-[var(--ink-primary)] text-[var(--paper-cream)] font-body text-base shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </Layout>
  );
}
