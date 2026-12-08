import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, ShoppingBag, Menu, Paintbrush, User, X, LayoutDashboard } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import BrandLogo from './BrandLogo.jsx';
import { SITE_CONFIG } from '../data/siteConfig.js';

const NAV_LINKS = [
  { to: '/shop', label: 'Collections' },
  { to: '/blog', label: 'Journal' },
  { to: '/about', label: 'Our Story' },
  { to: '/faq', label: 'FAQ' },
  // No sign-in needed: email + mobile number finds a guest's orders.
  { to: '/track-order', label: 'Track Order' },
];

export default function Nav() {
  const { theme, setIsAdminOpen } = useTheme();
  const { admin } = useAdminAuth();
  const { customer, accountsEnabled } = useCustomerAuth();
  const { cartCount, setIsCartOpen, wishlist } = useCart();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${theme.navStyle}`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1 sm:gap-4 lg:gap-6">
          <button onClick={() => setIsMenuOpen((open) => !open)} className="lg:hidden w-11 h-11 -ml-1 inline-flex items-center justify-center" aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <Link to="/" aria-label={`${SITE_CONFIG.name} home`} className="min-w-0 transition-opacity hover:opacity-80">
            <BrandLogo accent={theme.accentColor} size="sm" className="lg:hidden" />
            <BrandLogo accent={theme.accentColor} size="md" className="hidden lg:inline-flex" />
          </Link>
        </div>

        <nav className="hidden lg:flex gap-10 text-sm font-medium tracking-wide" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`hover:opacity-60 transition-opacity ${location.pathname === link.to ? 'underline underline-offset-4' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center sm:gap-2 lg:gap-6">
          {/* Admin tools only for a signed-in admin. Shoppers never see them;
              staff sign in by going to /admin directly. */}
          {admin && (
            <>
              <button onClick={() => setIsAdminOpen(true)} className="hidden md:flex items-center gap-2 text-xs font-semibold tracking-widest uppercase hover:opacity-60 transition-opacity">
                <Paintbrush size={16} /> Theme
              </button>
              <Link to="/admin" className="hidden md:flex items-center gap-2 text-xs font-semibold tracking-widest uppercase hover:opacity-60 transition-opacity">
                <LayoutDashboard size={16} /> Admin
              </Link>
            </>
          )}
          {customer || accountsEnabled ? (
            <Link
              to={customer ? '/account' : '/login'}
              className="w-11 h-11 inline-flex items-center justify-center hover:opacity-60 transition-opacity"
              aria-label={customer ? `Your account, signed in as ${customer.name}` : 'Sign in'}
            >
              <User size={22} />
            </Link>
          ) : (
            // Greyed out until the store's email is set up (sign-in uses emailed
            // codes). Hidden on phones, where every pixel of the bar counts.
            <span className="hidden sm:inline-flex p-2 opacity-30 cursor-not-allowed" title="Customer accounts coming soon" aria-label="Customer accounts coming soon" role="img">
              <User size={24} />
            </span>
          )}
          <Link
            to="/wishlist"
            className="relative w-11 h-11 inline-flex items-center justify-center hover:opacity-60 transition-opacity"
            aria-label={`Open wishlist, ${wishlist.length} items`}
          >
            <Heart size={22} />
            {wishlist.length > 0 && (
              <span
                className="absolute top-0 right-0 w-5 h-5 flex items-center justify-center text-[10px] text-white rounded-full font-bold shadow-sm"
                style={{ backgroundColor: theme.accentColor }}
              >
                {wishlist.length}
              </span>
            )}
          </Link>
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative w-11 h-11 -mr-1 inline-flex items-center justify-center hover:opacity-60 transition-opacity"
            aria-label={`Open cart, ${cartCount} items`}
          >
            <ShoppingBag size={22} />
            {cartCount > 0 && (
              <span
                className="absolute top-0 right-0 w-5 h-5 flex items-center justify-center text-[10px] text-white rounded-full font-bold shadow-sm"
                style={{ backgroundColor: theme.accentColor }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <nav className="lg:hidden border-t border-current/10 px-4 py-2 bg-inherit max-h-[calc(100dvh-4rem)] overflow-y-auto" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => <Link key={link.to} to={link.to} onClick={() => setIsMenuOpen(false)} aria-current={location.pathname === link.to ? 'page' : undefined} className={`flex items-center min-h-[48px] border-b border-current/10 text-base tracking-wide ${location.pathname === link.to ? 'font-semibold' : 'font-medium'}`}>{link.label}</Link>)}
          <Link to="/wishlist" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 min-h-[48px] border-b border-current/10 text-base font-medium"><Heart size={18} /> Wishlist{wishlist.length ? ` (${wishlist.length})` : ''}</Link>
          {(customer || accountsEnabled) && <Link to={customer ? '/account' : '/login'} onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 min-h-[48px] border-b border-current/10 text-base font-medium"><User size={18} /> {customer ? 'My account' : 'Sign in'}</Link>}
          {admin && <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 min-h-[48px] text-base font-medium"><LayoutDashboard size={18} /> Admin workspace</Link>}
        </nav>
      )}
    </header>
  );
}
