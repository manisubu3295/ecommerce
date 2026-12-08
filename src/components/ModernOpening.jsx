import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowUpRight, Scissors } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';
import BrandLogo from './BrandLogo.jsx';
import NotifyMeForm from './NotifyMeForm.jsx';
import { formatLaunchDate, launchSettings } from '../lib/launch.js';
import { whatsAppLink } from '../lib/whatsapp.js';
import { useCatalog } from '../context/CatalogContext.jsx';
import { useOpeningCeremony } from '../hooks/useOpeningCeremony.js';
import { focusPosition } from '../lib/imagePrep.js';

// The "modern" Grand Opening: an editorial fashion-launch page — ivory
// ground with drifting colour glows and film grain, oversized italic serif
// type, a moving strip of the real collection with a satin ribbon across it.
// Cutting the ribbon snaps it apart, throws confetti, and opens onto the shop
// through a widening circle.
export default function ModernOpening({ mode = 'closed', launch: rawLaunch, settings = {}, onDone, onRefresh }) {
  const launch = launchSettings(rawLaunch);
  const { products } = useCatalog();
  const { phase, isCut, left, timeUp, cutRibbon } = useOpeningCeremony({ mode, launch, onDone, onRefresh, timing: { cut: 700, leave: 3600, done: 4600 } });

  const numericDate = formatLaunchDate(launch, { day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '.');
  const longDate = formatLaunchDate(launch, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeLabel = formatLaunchDate(launch, { hour: 'numeric', minute: '2-digit', hour12: true });
  const whatsapp = whatsAppLink(settings.whatsapp, `Hi ${SITE_CONFIG.name}, I have a question.`);
  const email = settings.supportEmail || SITE_CONFIG.email;

  // Up to 10 product photos, repeated so the strip loops seamlessly.
  const photos = useMemo(() => {
    const list = products.map((product) => ({ src: product.image || product.images?.[0], name: product.name, focus: product.imageFocus })).filter((photo) => photo.src).slice(0, 10);
    return list.length ? [...list, ...list] : [];
  }, [products]);

  return (
    <div
      className={`mo-stage fixed inset-0 z-[100] overflow-y-auto overflow-x-hidden ${phase === 'leaving' ? 'mo-leaving' : ''}`}
      role={mode === 'ceremony' ? 'dialog' : undefined}
      aria-modal={mode === 'ceremony' ? 'true' : undefined}
      aria-label={mode === 'ceremony' ? `${SITE_CONFIG.name} grand opening` : undefined}
    >
      {mode === 'closed' && (
        <Helmet>
          <title>{`Grand Opening on ${formatLaunchDate(launch)} | ${SITE_CONFIG.name}`}</title>
          <meta name="description" content={`${SITE_CONFIG.name} opens on ${longDate}. ${SITE_CONFIG.tagline}`} />
        </Helmet>
      )}

      {/* Drifting colour glows + film grain. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="mo-blob mo-blob-a" /><div className="mo-blob mo-blob-b" /><div className="mo-blob mo-blob-c" />
      </div>
      <svg aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full opacity-[0.16] mix-blend-multiply">
        <filter id="mo-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" /></filter>
        <rect width="100%" height="100%" filter="url(#mo-grain)" />
      </svg>

      <div className="relative z-[2] flex min-h-full flex-col">
        <header className="flex items-center justify-between px-5 py-5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[color:var(--mo-ink)] sm:px-10">
          <BrandLogo size="sm" accent="#C9627C" className="normal-case tracking-normal" />
          <span className="hidden sm:inline">Grand Opening — {numericDate}</span>
          <span className="inline-flex items-center gap-2"><span className="mo-live-dot" />{isCut ? 'Now open' : 'Coming soon'}</span>
        </header>

        <main className="flex flex-1 flex-col">
          <section className="px-5 pt-6 text-center sm:px-10 sm:pt-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[color:var(--mo-rose)]">
              {isCut ? 'The wait is over' : 'Save the date'}
            </p>
            <h1 className="mo-display mx-auto mt-4 max-w-5xl text-[color:var(--mo-ink)]">
              {isCut ? <>Now <em>open.</em></> : <>The doors <em>open</em> {formatLaunchDate(launch, { day: 'numeric', month: 'short' })}</>}
            </h1>
          </section>

          {/* The collection, with the ribbon across it. */}
          <section className="relative mt-10 sm:mt-14" aria-label={photos.length ? 'A preview of the collection' : undefined}>
            {photos.length > 0 && (
              <div className="mo-strip-mask overflow-hidden">
                <div className="mo-strip flex w-max gap-4 sm:gap-6">
                  {photos.map((photo, index) => (
                    <figure key={index} className={`mo-card shrink-0 ${index % 2 ? 'mo-card-down' : ''}`} aria-hidden={index >= photos.length / 2 ? 'true' : undefined}>
                      <img src={photo.src} alt={index < photos.length / 2 ? photo.name : ''} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: focusPosition(photo.focus) }} />
                    </figure>
                  ))}
                </div>
              </div>
            )}

            <div className={`pointer-events-none absolute inset-x-0 ${photos.length ? 'top-1/2 -translate-y-1/2' : 'top-0'} h-24`}>
              <div className={`mo-ribbon mo-ribbon-left ${isCut ? 'mo-ribbon-cut' : ''}`} />
              <div className={`mo-ribbon mo-ribbon-right ${isCut ? 'mo-ribbon-cut' : ''}`} />
              <ModernBow className={`absolute left-1/2 top-1/2 w-[124px] -translate-x-1/2 -translate-y-1/2 ${isCut ? 'mo-bow-gone' : ''}`} />
              {mode === 'ceremony' && (
                <span className={`mo-scissors absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${phase === 'snipping' ? 'mo-scissors-in' : ''}`} aria-hidden="true">
                  <Scissors size={28} strokeWidth={1.75} />
                </span>
              )}
            </div>
          </section>

          <section className="mx-auto mt-10 w-full max-w-5xl px-5 text-center sm:mt-14 sm:px-10">
            {mode === 'closed' ? (
              <>
                {timeUp ? (
                  <p className="mo-serif text-3xl italic text-[color:var(--mo-ink)]">Any moment now…</p>
                ) : (
                  <div className="grid grid-cols-4 divide-x divide-[color:var(--mo-line)] border-y border-[color:var(--mo-line)]" role="timer" aria-label={`${left.days} days, ${left.hours} hours, ${left.minutes} minutes to go`}>
                    {[['Days', left.days], ['Hours', left.hours], ['Mins', left.minutes], ['Secs', left.seconds]].map(([label, value]) => (
                      <div key={label} className="py-5 sm:py-7" aria-hidden="true">
                        <div className="mo-serif text-[clamp(2.4rem,8vw,5.5rem)] font-light leading-none tabular-nums text-[color:var(--mo-ink)]">{String(value).padStart(2, '0')}</div>
                        <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[color:var(--mo-muted)]">{label}</div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-6 text-sm tracking-wide text-[color:var(--mo-muted)]">{longDate} · {timeLabel} IST</p>
                <div className="mt-10"><NotifyMeForm tone="modern" /></div>

                <div className="mt-10 grid gap-3 text-left sm:grid-cols-2">
                  <Link to="/track-order" className="mo-glass group flex items-center justify-between gap-4 p-5">
                    <span><span className="block text-[11px] font-semibold uppercase tracking-[0.25em] text-[color:var(--mo-rose)]">Ordered already?</span><span className="mt-1 block text-[15px] text-[color:var(--mo-ink)]">Your order is safe — track it here.</span></span>
                    <ArrowUpRight className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" size={20} />
                  </Link>
                  <div className="mo-glass flex flex-col justify-center p-5">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.25em] text-[color:var(--mo-rose)]">Questions?</span>
                    <span className="mt-1 flex flex-wrap gap-x-4 text-[15px] text-[color:var(--mo-ink)]">
                      <a href={`mailto:${email}`} className="underline decoration-[color:var(--mo-line)] underline-offset-4 hover:decoration-current">{email}</a>
                      {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline decoration-[color:var(--mo-line)] underline-offset-4 hover:decoration-current">WhatsApp</a>}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="mx-auto max-w-md text-[15px] leading-relaxed text-[color:var(--mo-muted)]">
                  {isCut ? 'Thank you for being here. Step inside.' : 'Kanjeevaram silks, pattu half-sarees and cinema couture. One cut and the collection is yours to explore.'}
                </p>
                {!isCut && (
                  <div className="mt-8 flex flex-col items-center gap-4">
                    <button type="button" onClick={cutRibbon} disabled={phase !== 'idle'} autoFocus className="mo-cta inline-flex items-center gap-3 rounded-full px-9 py-4 text-sm font-semibold tracking-wide">
                      <Scissors aria-hidden="true" size={18} /> Cut the ribbon
                    </button>
                    <button type="button" onClick={() => onDone?.()} className="text-xs font-semibold uppercase tracking-[0.3em] text-[color:var(--mo-muted)] hover:text-[color:var(--mo-ink)]">Skip</button>
                  </div>
                )}
              </>
            )}
          </section>
        </main>

        <footer className="mt-14">
          <div className="mo-marquee overflow-hidden border-y border-[color:var(--mo-line)] py-3" aria-hidden="true">
            <div className="mo-marquee-track flex w-max gap-10 whitespace-nowrap">
              {Array.from({ length: 2 }).flatMap((_, copy) => ['Grand Opening', numericDate, 'Kanjeevaram', 'Pattu', 'Cinema Couture', SITE_CONFIG.name].map((word, index) => (
                <span key={`${copy}-${index}`} className="mo-serif text-2xl italic text-[color:var(--mo-ink)] sm:text-3xl">{word} <span className="not-italic text-[color:var(--mo-rose)]">✦</span></span>
              )))}
            </div>
          </div>
          {mode === 'closed' && (
            <div className="py-5 text-center">
              <Link to="/admin" className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[color:var(--mo-muted)]/60 hover:text-[color:var(--mo-ink)]">Staff sign in</Link>
            </div>
          )}
        </footer>
      </div>

      {isCut && <Confetti />}
    </div>
  );
}

function ModernBow({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 124 84" className={className}>
      <defs>
        <linearGradient id="mo-satin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6C9D3" /><stop offset="0.45" stopColor="#E0889D" /><stop offset="1" stopColor="#B4506B" />
        </linearGradient>
      </defs>
      <path d="M56 44 L38 80 L47 76 L51 84 L62 48 Z M68 44 L86 80 L77 76 L73 84 L62 48 Z" fill="url(#mo-satin)" />
      <path d="M62 40 C44 10 8 16 14 40 C8 64 44 70 62 40 Z M62 40 C80 10 116 16 110 40 C116 64 80 70 62 40 Z" fill="url(#mo-satin)" />
      <path d="M24 34 C36 30 48 33 58 40 M100 34 C88 30 76 33 66 40" stroke="#FFF" strokeOpacity="0.55" strokeWidth="1.6" fill="none" />
      <rect x="54" y="31" width="16" height="18" rx="6" fill="#C9627C" />
    </svg>
  );
}

function Confetti() {
  const pieces = useMemo(() => Array.from({ length: 70 }, (_, index) => {
    const r = (n) => { const x = Math.sin(index * n) * 10000; return x - Math.floor(x); };
    return {
      left: `${r(12.9898) * 100}%`,
      delay: `${(r(78.233) * 0.9).toFixed(2)}s`,
      duration: `${(2.8 + r(39.42) * 2.4).toFixed(2)}s`,
      width: 6 + Math.round(r(4.1) * 6),
      color: ['#1A1416', '#E0889D', '#F6B24A', '#6B2D5C', '#F4EFE8', '#C9A24A'][index % 6],
      drift: `${Math.round((r(7.7) - 0.5) * 220)}px`,
      spin: `${Math.round(360 + r(3.3) * 720)}deg`,
    };
  }), []);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[4] overflow-hidden">
      {pieces.map((piece, index) => (
        <span key={index} className="mo-confetti absolute -top-4 block" style={{ left: piece.left, width: piece.width, height: piece.width * 0.45, background: piece.color, animationDelay: piece.delay, animationDuration: piece.duration, '--mo-drift': piece.drift, '--mo-spin': piece.spin }} />
      ))}
    </div>
  );
}
