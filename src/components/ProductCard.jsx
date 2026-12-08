import React from 'react';
import { focusPosition } from '../lib/imagePrep.js';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency } from '../data/siteConfig.js';

export default function ProductCard({ product, featured = false }) {
  const { theme } = useTheme();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const available = product.inStock && (!Number.isFinite(product.stockQty) || product.stockQty > 0);
  const wishlisted = isWishlisted(product.id);

  return (
    <div className={`group ${featured ? 'lg:row-span-2' : ''}`}>
      <Link to={`/product/${product.slug}`} className="block">
        <div className={`relative overflow-hidden bg-gray-100 mb-3 sm:mb-6 ${featured ? 'aspect-[3/4] lg:aspect-[3/5] lg:h-full' : 'aspect-[3/4]'}`}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
            style={{ objectPosition: focusPosition(product.imageFocus) }}
          />
          {product.movie && <div className="absolute top-2 left-2 sm:top-4 sm:left-4 max-w-[calc(100%-1rem)] truncate px-2 sm:px-3 py-1 text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-white backdrop-blur-md bg-black/40 border border-white/20">
            {product.movie}
          </div>}
          {!available ? (
            <div className="absolute bottom-2 left-2 sm:bottom-auto sm:left-auto sm:top-4 sm:right-4 px-2 sm:px-3 py-1 text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-white bg-black/70">
              Sold out
            </div>
          ) : product.bestSeller ? (
            <div className="absolute bottom-2 left-2 sm:bottom-auto sm:left-auto sm:top-4 sm:right-4 px-2 sm:px-3 py-1 text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-white" style={{ backgroundColor: theme.accentColor }}>
              Best Seller
            </div>
          ) : null}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={wishlisted}
            className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 z-10 w-10 h-10 inline-flex items-center justify-center rounded-full bg-white/90 backdrop-blur-md shadow-sm hover:scale-110 transition-transform"
          >
            <Heart size={16} className={wishlisted ? 'text-red-500' : 'text-gray-700'} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden [@media(hover:hover)]:flex items-end justify-center pb-8">
            {available ? (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addToCart(product, product.sizes?.[0] ?? null);
                }}
                className="translate-y-4 group-hover:translate-y-0 px-8 py-3 bg-white text-black text-sm font-bold tracking-widest uppercase transition-all duration-300 hover:bg-black hover:text-white"
              >
                Add to Bag
              </button>
            ) : (
              <span className="translate-y-4 group-hover:translate-y-0 px-8 py-3 bg-white/80 text-black/60 text-sm font-bold tracking-widest uppercase">
                Sold Out
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col">
          <p className="text-[10px] sm:text-xs uppercase tracking-widest opacity-50 mb-1 sm:mb-2 truncate">{product.category}</p>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-4">
            <h4 className={`text-[15px] sm:text-lg font-medium leading-snug line-clamp-2 ${theme.fontHeading}`}>{product.name}</h4>
            <span className="text-[15px] sm:text-lg font-semibold sm:font-light tracking-wide whitespace-nowrap">{formatCurrency(product.price)}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
