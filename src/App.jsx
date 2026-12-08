import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useTheme } from './context/ThemeContext.jsx';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import ThemeAdminPanel from './components/ThemeAdminPanel.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import WhatsAppButton from './components/WhatsAppButton.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import About from './pages/About.jsx';
import FAQ from './pages/FAQ.jsx';
import Contact from './pages/Contact.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import NotFound from './pages/NotFound.jsx';
import TrackOrder from './pages/TrackOrder.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Blog from './pages/Blog.jsx';
import BlogPost from './pages/BlogPost.jsx';
import ShippingIndex from './pages/ShippingIndex.jsx';
import LocationPage from './pages/LocationPage.jsx';
import Login from './pages/Login.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Policy from './pages/Policy.jsx';
import Signup from './pages/Signup.jsx';
import Account from './pages/Account.jsx';
import { useCatalog } from './context/CatalogContext.jsx';
import { useAdminAuth } from './context/AdminAuthContext.jsx';
import GrandOpening from './components/GrandOpening.jsx';
import { ceremonyActive, formatLaunchDate, isStoreOpen } from './lib/launch.js';

// Pages a shopper can still reach while the store is closed, so anyone who
// has already ordered can follow their order and read the policies.
const OPEN_WHILE_CLOSED = ['/track-order', '/order-success', '/policies/'];
const CEREMONY_SEEN_KEY = 'bc-grand-opening-seen';

function readCeremonySeen() {
  try { return localStorage.getItem(CEREMONY_SEEN_KEY) === '1'; } catch { return false; }
}

// The admin is only downloaded when someone opens /admin, so shoppers never
// load its code.
const Admin = lazy(() => import('./pages/Admin.jsx'));
const adminFallback = <div className="min-h-screen flex items-center justify-center text-sm opacity-60">Loading the admin…</div>;

export default function App() {
  const { theme } = useTheme();
  const { settings, settingsLoaded, refreshSettings } = useCatalog();
  const { admin, loading: adminLoading } = useAdminAuth();
  const announcement = settings.announcement || 'Free global shipping on archival pieces.';
  const { pathname } = useLocation();

  // Re-checked every 30 seconds so an auto-open moment is caught live.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);
  const storeOpen = isStoreOpen(settings.launch, now);
  const [ceremonySeen, setCeremonySeen] = useState(readCeremonySeen);
  const [previewGate, setPreviewGate] = useState(null); // admin previewing: 'closed' | 'ceremony'
  const finishCeremony = () => {
    try { localStorage.setItem(CEREMONY_SEEN_KEY, '1'); } catch { /* private mode: show it again next time */ }
    setCeremonySeen(true);
  };

  // The admin is its own full-screen workspace, without the storefront's
  // announcement bar, nav, footer, or cart.
  if (pathname.startsWith('/admin')) {
    return <><ScrollToTop /><Suspense fallback={adminFallback}><Admin /></Suspense></>;
  }

  // Closed to the public: everyone but a signed-in admin gets the Grand
  // Opening page. Wait for the live setting first, so the shop never flashes.
  const reachableWhileClosed = OPEN_WHILE_CLOSED.some((path) => pathname.startsWith(path));
  if (!storeOpen && !admin && !reachableWhileClosed) {
    if (!settingsLoaded || adminLoading) return <div className="fixed inset-0 bg-[#4A0A14]" aria-busy="true" />;
    return <GrandOpening mode="closed" launch={settings.launch} settings={settings} onRefresh={refreshSettings} />;
  }

  const showCeremony = storeOpen && !ceremonySeen && ceremonyActive(settings.launch, now) && !reachableWhileClosed;

  return (
    <div className="min-h-screen font-sans transition-colors duration-700 ease-in-out flex flex-col">
      <ScrollToTop />
      {!storeOpen && admin && (
        <div className="sticky top-0 z-[60] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#4A0A14] px-4 py-2 text-center text-xs text-[#F7E7C6]">
          <span><strong className="text-[#E3B75A]">Private preview.</strong> The shop is closed to the public — visitors see the Grand Opening page ({formatLaunchDate(settings.launch)}).</span>
          <span className="flex gap-3">
            <button type="button" onClick={() => setPreviewGate('closed')} className="underline underline-offset-4">See what visitors see</button>
            <button type="button" onClick={() => setPreviewGate('ceremony')} className="underline underline-offset-4">Preview the ribbon cutting</button>
          </span>
        </div>
      )}
      <div
        className="w-full text-center py-2 text-xs tracking-widest uppercase font-medium text-white transition-colors duration-700"
        style={{ backgroundColor: theme.accentColor }}
      >
        {announcement}
      </div>

      <Nav />

      <div className="flex-grow flex flex-col">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/admin" element={<Suspense fallback={adminFallback}><Admin /></Suspense>} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/shipping" element={<ShippingIndex />} />
          <Route path="/shipping/:citySlug" element={<LocationPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/policies/:slug" element={<Policy />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/account" element={<Account />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <Footer />

      {showCeremony && <GrandOpening mode="ceremony" launch={settings.launch} settings={settings} onDone={finishCeremony} />}
      {previewGate && (
        <>
          <GrandOpening mode={previewGate} launch={settings.launch} settings={settings} onDone={() => setPreviewGate(null)} />
          <button type="button" onClick={() => setPreviewGate(null)} className="fixed right-4 top-4 z-[110] rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#4A0A14] shadow-lg">Close preview</button>
        </>
      )}
      <WhatsAppButton />
      <CartDrawer />
      <CheckoutModal />
      <ThemeAdminPanel />
    </div>
  );
}
