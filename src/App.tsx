import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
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
  api,
  clearStoredAuth,
  getStoredUser,
  setStoredToken,
  setStoredUser,
  saveRegisteredAccount,
} from './services/api';
import type { CartItem, MenuItem, User } from './types';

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
  backendOnline: boolean;
  totalCartCount: number;
  cartSubtotal: number;
  cartItems: CartItem[];
  toastMessage: string | null;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onLogout: () => void;
  onOpenCart: () => void;
  onAddToCart: (dish: MenuItem) => void;
  onSelectPlan: (plan: string, price: number) => void;
  onLoginDemo: (role: 'CLIENT' | 'VENDOR' | 'SUPER_ADMIN') => void;
}

const AppShell: React.FC<AppShellProps> = ({
  user,
  backendOnline,
  totalCartCount,
  cartSubtotal,
  cartItems,
  toastMessage,
  onOpenAuth,
  onLogout,
  onOpenCart,
  onAddToCart,
  onSelectPlan,
  onLoginDemo,
}) => {
  const { pathname } = useLocation();
  const isLandingRoute = pathname === '/';

  return (
    <div
      className={
        isLandingRoute
          ? 'min-h-screen bg-[#152D18] text-[#F5F0E3] flex flex-col'
          : 'min-h-screen bg-[#f7f9ff] text-[#171c21] flex flex-col font-sans selection:bg-[#82c46c]/40 selection:text-[#125104]'
      }
    >
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#152D18] text-[#F5F0E3] px-5 py-3 rounded-2xl shadow-2xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 border border-[#F5F0E3]/15">
          <span className="material-symbols-outlined text-[18px] text-[#C8E29D]">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Keep legacy Navbar on all non-landing routes */}
      {!isLandingRoute && (
        <Navbar
          user={user}
          onOpenAuth={onOpenAuth}
          onLogout={onLogout}
          onOpenCart={onOpenCart}
          cartCount={totalCartCount}
          backendOnline={backendOnline}
        />
      )}

      {/* Main Content */}
      <main className={isLandingRoute ? 'w-full flex-1' : 'w-full pt-20 flex-1'}>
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
                onSelectPlan={onSelectPlan}
                cartSubtotal={cartSubtotal}
                cartItemCount={totalCartCount}
                cartItems={cartItems}
              />
            }
          />
          <Route
            path="/ai-planner"
            element={<AIPlannerPage user={user} onSelectPlan={onSelectPlan} />}
          />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                user={user}
                onOpenAuth={onOpenAuth}
                onLoginDemo={onLoginDemo}
              />
            }
          />
          <Route path="/tracking" element={<OrderTrackingPage />} />
          <Route
            path="/admin"
            element={
              <AdminPage
                user={user}
                onLoginDemo={onLoginDemo}
                onOpenAuth={onOpenAuth}
              />
            }
          />
        </Routes>
      </main>

      {/* Keep legacy Footer on all non-landing routes */}
      {!isLandingRoute && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const savedUser = getStoredUser();
    if (savedUser) {
      setUser(savedUser);
    }

    api
      .checkHealth()
      .then((res) => {
        if (res.data?.status === 'ONLINE' || res.success) {
          setBackendOnline(true);
        }
      })
      .catch(() => {
        setBackendOnline(false);
      });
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
    showToast(
      `Selamat datang, ${loggedUser.name}! (${loggedUser.role === 'VENDOR' ? 'Mitra Toko' : 'Client PIC'})`
    );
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
          ? 'superadmin@saji.ai'
          : role === 'VENDOR'
          ? 'chef.haryo@kurniaboga.com'
          : 'sarah.wijaya@telkom.co.id',
      name:
        role === 'SUPER_ADMIN'
          ? 'Super Admin Platform'
          : role === 'VENDOR'
          ? 'Chef Haryo (Kurnia Boga)'
          : 'Sarah Wijaya (PT Telkom Indonesia)',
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
    showToast(`✓ Ditambahkan: ${dish.name}`);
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

  const handleSelectPlan = (plan: string, price: number) => {
    showToast(`Paket ${plan} (Rp ${price.toLocaleString('id-ID')}) siap diproses.`);
    setIsAuthOpen(true);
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
        backendOnline={backendOnline}
        totalCartCount={totalCartCount}
        cartSubtotal={cartSubtotal}
        cartItems={cartItems}
        toastMessage={toastMessage}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onOpenCart={() => setIsCartOpen(true)}
        onAddToCart={handleAddToCart}
        onSelectPlan={handleSelectPlan}
        onLoginDemo={handleLoginDemo}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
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
