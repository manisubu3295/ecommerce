import React from 'react';
import { SITE_CONFIG } from '../data/siteConfig.js';

// Barani's Couture identity — "The Doorway".
// The mark is a slim arch (a temple doorway, and the arched mirror of a
// couture fitting room) framing a soft italic B, with a four-point sparkle at
// its crown like a bindi. Ink follows `currentColor`, so it sits on any theme;
// only the sparkle takes the accent colour.

export function BrandMark({ className = 'h-10 w-auto', accent = '#C9627C', title }) {
  return (
    <svg viewBox="0 0 40 52" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'} fill="none">
      <path d="M4 51V21a16 16 0 0 1 32 0v30" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 51V21.5a11.5 11.5 0 0 1 23 0V51" stroke="currentColor" strokeWidth="0.6" opacity="0.45" />
      <path d="M0.5 51.2h39" stroke="currentColor" strokeWidth="1.6" />
      <path d="M20 7.4c.8 3.3 1.8 4.3 5.1 5.1-3.3.8-4.3 1.8-5.1 5.1-.8-3.3-1.8-4.3-5.1-5.1 3.3-.8 4.3-1.8 5.1-5.1Z" fill={accent} />
      <text x="20.6" y="44" textAnchor="middle" fill="currentColor" fontFamily="Fraunces, 'Playfair Display', Georgia, serif" fontStyle="italic" fontWeight="400" fontSize="25">B</text>
    </svg>
  );
}

// variant="horizontal": mark | Barani's / COUTURE   (nav, admin)
// variant="stacked":    mark above the words, centred (footer, opening page)
// variant="wordmark":   words only
export default function BrandLogo({ variant = 'horizontal', accent, className = '', markClassName, size = 'md' }) {
  const scale = { sm: { name: 'text-[22px]', couture: 'text-[8.5px]', mark: 'h-9' }, md: { name: 'text-[26px]', couture: 'text-[9.5px]', mark: 'h-11' }, lg: { name: 'text-[40px]', couture: 'text-[12px]', mark: 'h-16' } }[size];
  const words = (
    <span className={`flex flex-col ${variant === 'stacked' ? 'items-center' : 'items-start'} leading-none`}>
      <span className={`brand-serif italic font-light tracking-[-0.02em] ${scale.name}`}>Barani’s</span>
      <span className={`mt-[0.35em] font-sans font-semibold uppercase tracking-[0.52em] ${scale.couture}`} style={{ marginRight: '-0.52em' }}>Couture</span>
    </span>
  );
  const mark = <BrandMark accent={accent} className={`${markClassName || scale.mark} w-auto shrink-0`} />;

  return (
    <span className={`inline-flex ${variant === 'stacked' ? 'flex-col items-center gap-3' : 'items-center gap-3'} ${className}`} aria-label={SITE_CONFIG.name} role="img">
      {variant !== 'wordmark' && mark}
      {variant === 'horizontal' && <span aria-hidden="true" className="h-8 w-px bg-current opacity-25" />}
      <span aria-hidden="true">{words}</span>
    </span>
  );
}
