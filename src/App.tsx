import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import './styles/editorial.css';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { EditorialLandingPage } from './pages/EditorialLandingPage';
import { KatalogPage } from './pages/KatalogPage';
import { PricingPage } from './pages/PricingPage';
import { AIPlannerPage } from './pages/AIPlannerPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { AdminPage } from './pages/AdminPage';
import {
  clearStoredAuth,
  getStoredUser,
  setStoredToken,
  setStoredUser,
  saveRegisteredAccount,
} from './services/api';
import type { CartItem, MenuItem, SelectedQuote, User } from './types';

/* ───────── Scroll-to-top on route change ───────── */
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

interface AppShellProps {
  user: User | null;
  totalCartCount: number;
  cartSubtotal: number;
  cartItems: CartItem[];
  selectedQuote: SelectedQuote | null;
  toastMessage: string | null;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onLogout: () => void;
  onOpenCart: () => void;
  onAddToCart: (dish: MenuItem) => void;
  onSelectPlan: (
    plan: string,
    price: number,
    source?: 'planner' | 'subscription',
    detail?: string
  ) => void;
  onClearQuote: () => void;
  onLoginDemo: (role: 'CLIENT' | 'VENDOR' | 'SUPER_ADMIN') => void;
}

const AppShell: React.FC<AppShellProps> = ({
  user,
  totalCartCount,
  cartSubtotal,
  cartItems,
  selectedQuote,
  toastMessage,
  onOpenAuth,
  onLogout,
  onOpenCart,
  onAddToCart,
  onSelectPlan,
  onClearQuote,
  onLoginDemo,
}) => {
  return (
    <div className="saji-editorial min-h-screen bg-[#152D18] text-[#F5F0E3] flex flex-col">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-[#152D18] text-[#F5F0E3] px-5 py-3 rounded-2xl shadow-2xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 border border-[#F5F0E3]/20"
        >
          <CheckCircle2 className="w-[18px] h-[18px] text-[#C8E29D] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="w-full flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <EditorialLandingPage
                user={user}
                cartCount={totalCartCount}
                onOpenAuth={onOpenAuth}
                onOpenCart={onOpenCart}
                onLogout={onLogout}
                onAddToCart={onAddToCart}
              />
            }
          />
          <Route
            path="/katalog"
            element={
              <KatalogPage
                user={user}
                onOpenAuth={onOpenAuth}
                onLogout={onLogout}
                onAddToCart={onAddToCart}
                cartItemCount={totalCartCount}
                cartSubtotal={cartSubtotal}
                onOpenCart={onOpenCart}
              />
            }
          />
          <Route
            path="/pricing"
            element={
              <PricingPage
                user={user}
                onOpenAuth={onOpenAuth}
                onLogout={onLogout}
                onOpenCart={onOpenCart}
                onSelectPlan={onSelectPlan}
                cartSubtotal={cartSubtotal}
                cartItemCount={totalCartCount}
                cartItems={cartItems}
                selectedQuote={selectedQuote}
                onClearQuote={onClearQuote}
              />
            }
          />
          <Route
            path="/ai-planner"
            element={
              <AIPlannerPage
                user={user}
                cartCount={totalCartCount}
                onOpenAuth={onOpenAuth}
                onOpenCart={onOpenCart}
                onLogout={onLogout}
                onSelectPlan={onSelectPlan}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                user={user}
                cartCount={totalCartCount}
                onOpenAuth={onOpenAuth}
                onOpenCart={onOpenCart}
                onLogout={onLogout}
                onLoginDemo={onLoginDemo}
              />
            }
          />
          <Route
            path="/tracking"
            element={
              <OrderTrackingPage
                user={user}
                cartCount={totalCartCount}
                onOpenAuth={onOpenAuth}
                onOpenCart={onOpenCart}
                onLogout={onLogout}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <AdminPage
                user={user}
                cartCount={totalCartCount}
                onLoginDemo={onLoginDemo}
                onOpenAuth={onOpenAuth}
                onOpenCart={onOpenCart}
                onLogout={onLogout}
              />
            }
          />
        </Routes>
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<SelectedQuote | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const savedUser = getStoredUser();
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const handleOpenAuth = (tab: 'login' | 'register' = 'login') => {
    setAuthInitialTab(tab);
    setIsAuthOpen(true);
  };

  const handleAuthSuccess = (loggedUser: User) => {
    setUser(loggedUser);
    setStoredUser(loggedUser);
    saveRegisteredAccount(loggedUser);
    const roleLabel =
      loggedUser.role === 'SUPER_ADMIN'
        ? 'Admin Platform'
        : loggedUser.role === 'VENDOR'
          ? 'Mitra Dapur'
          : 'Client PIC';
    showToast(`Selamat datang, ${loggedUser.name}! (${roleLabel})`);
  };

  const handleLoginDemo = (role: 'CLIENT' | 'VENDOR' | 'SUPER_ADMIN') => {
    const demoUser: User = {
      id:
        role === 'SUPER_ADMIN'
          ? 'usr_demo_admin'
          : role === 'VENDOR'
            ? 'usr_demo_vendor'
            : 'usr_demo_client',
      email:
        role === 'SUPER_ADMIN'
          ? 'admin.demo@saji.ai'
          : role === 'VENDOR'
            ? 'mitra.demo@saji.ai'
            : 'pic.demo@saji.ai',
      name:
        role === 'SUPER_ADMIN'
          ? 'Super Admin Saji.AI'
          : role === 'VENDOR'
            ? 'Chef Haryo (Kurnia Boga)'
            : 'Demo Client PIC',
      role,
      namaToko: role === 'VENDOR' ? 'Kurnia Boga Mandiri' : undefined,
      alamatToko: role === 'VENDOR' ? 'Jl. Kemang Raya No. 42, Jakarta Selatan' : undefined,
      createdAt: new Date().toISOString(),
    };
    setStoredToken(`saji_token_demo_${role.toLowerCase()}`);
    setStoredUser(demoUser);
    saveRegisteredAccount(demoUser);
    handleAuthSuccess(demoUser);
  };

  const handleLogout = () => {
    clearStoredAuth();
    setUser(null);
    showToast('Anda telah keluar akun.');
  };

  const handleAddToCart = (dish: MenuItem) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.dish.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dish.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { dish, quantity: 1 }];
    });
    showToast(`Ditambahkan: ${dish.name}`);
  };

  const handleUpdateQty = (dishId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.dish.id === dishId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (dishId: string) => {
    setCartItems((prev) => prev.filter((item) => item.dish.id !== dishId));
  };

  const handleSelectPlan = (
    plan: string,
    price: number,
    source: 'planner' | 'subscription' = 'subscription',
    detail?: string
  ) => {
    setSelectedQuote({ title: plan, total: price, source, detail });
    showToast(`Paket ${plan} (Rp ${price.toLocaleString('id-ID')}) siap ditinjau.`);
    if (!user) {
      setIsAuthOpen(true);
    }
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (acc, item) => acc + item.dish.price * item.quantity,
    0
  );

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppShell
        user={user}
        totalCartCount={totalCartCount}
        cartSubtotal={cartSubtotal}
        cartItems={cartItems}
        selectedQuote={selectedQuote}
        toastMessage={toastMessage}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onOpenCart={() => setIsCartOpen(true)}
        onAddToCart={handleAddToCart}
        onSelectPlan={handleSelectPlan}
        onClearQuote={() => setSelectedQuote(null)}
        onLoginDemo={handleLoginDemo}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        user={user}
        onOpenAuth={handleOpenAuth}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Auth Modal (Login / Register Multi-role) */}
      <AuthModal
        isOpen={isAuthOpen}
        initialTab={authInitialTab}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </BrowserRouter>
  );
};

export default App;
