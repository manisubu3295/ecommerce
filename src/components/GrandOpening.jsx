import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Scissors } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';
import BrandLogo from './BrandLogo.jsx';
import NotifyMeForm from './NotifyMeForm.jsx';
import { formatLaunchDate, launchSettings } from '../lib/launch.js';
import { whatsAppLink } from '../lib/whatsapp.js';
import { useOpeningCeremony } from '../hooks/useOpeningCeremony.js';
import ModernOpening from './ModernOpening.jsx';

// The Grand Opening page, in the style chosen in Store settings
// (launch.style): "traditional" (below) or "modern" (ModernOpening.jsx).
//
// mode="closed"   Before the opening: the ribbon is tied, with a countdown.
//                 This is all the public sees until the store opens.
// mode="ceremony" The store is open: the visitor cuts the ribbon and the
//                 shop is revealed (once per browser).
export default function GrandOpening(props) {
  const launch = launchSettings(props.launch);
  return launch.style === 'modern' ? <ModernOpening {...props} /> : <TraditionalOpening {...props} />;
}

// A maroon-and-gold stage with a thoranam of mango leaves and marigolds, two
// lit kuthuvilakku lamps, a kolam ground and a silk ribbon across the doorway.
function TraditionalOpening({ mode = 'closed', launch: rawLaunch, settings = {}, onDone, onRefresh }) {
  const launch = launchSettings(rawLaunch);
  const { phase, isCut, left, timeUp, cutRibbon } = useOpeningCeremony({ mode, launch, onDone, onRefresh });

  const dateLabel = formatLaunchDate(launch, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeLabel = formatLaunchDate(launch, { hour: 'numeric', minute: '2-digit', hour12: true });
  const shortDate = formatLaunchDate(launch, { day: 'numeric', month: 'short' });
  const whatsapp = whatsAppLink(settings.whatsapp, `Hi ${SITE_CONFIG.name}, I have a question.`);
  const email = settings.supportEmail || SITE_CONFIG.email;

  return (
    <div
      className={`go-stage fixed inset-0 z-[100] overflow-y-auto overflow-x-hidden ${phase === 'leaving' ? 'go-leaving' : ''}`}
      role={mode === 'ceremony' ? 'dialog' : undefined}
      aria-modal={mode === 'ceremony' ? 'true' : undefined}
      aria-label={mode === 'ceremony' ? `${SITE_CONFIG.name} grand opening` : undefined}
    >
      {mode === 'closed' && (
        <Helmet>
          <title>{`Grand Opening on ${formatLaunchDate(launch)} | ${SITE_CONFIG.name}`}</title>
          <meta name="description" content={`${SITE_CONFIG.name} opens its doors on ${dateLabel}. ${SITE_CONFIG.tagline}`} />
        </Helmet>
      )}

      <KolamGround />
      <TempleBorder className="sticky top-0 z-[3]" />
      <Thoranam />

      <main className="relative z-[2] mx-auto flex min-h-[calc(100vh-24px)] max-w-5xl flex-col items-center px-4 pb-16 pt-6 text-center sm:pt-10">
        <p className="go-tamil text-base tracking-[0.2em] text-[color:var(--go-gold)] sm:text-lg" lang="ta">நல்வரவு</p>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.45em] text-[color:var(--go-cream)]/70">
          {isCut ? 'The doors are open' : 'You are cordially invited to the'}
        </p>
        <h1 className="mt-3 font-tradition text-[2.6rem] leading-[1.05] text-[color:var(--go-cream)] sm:text-6xl md:text-7xl">
          {isCut ? 'Welcome' : 'Grand Opening'}
        </h1>
        <BrandLogo size="md" accent="#E0889D" className="mt-5 text-[color:var(--go-gold)]" />
        <Ornament />

        {/* The doorway: lamps on either side, the ribbon across it. */}
        <div className="relative mt-6 w-full sm:mt-8">
          <Lamp className="absolute -top-24 left-0 z-[3] hidden h-[260px] md:block lg:-left-6" />
          <Lamp className="absolute -top-24 right-0 z-[3] hidden h-[260px] md:block lg:-right-6" />

          <div className="relative mx-auto h-[150px] w-full max-w-3xl">
            <div className={`go-ribbon go-ribbon-left ${isCut ? 'go-ribbon-fallen' : ''}`} />
            <div className={`go-ribbon go-ribbon-right ${isCut ? 'go-ribbon-fallen' : ''}`} />
            <Bow className={`absolute left-1/2 top-[18px] w-[150px] -translate-x-1/2 ${isCut ? 'go-bow-fall' : ''}`} label={shortDate} />
            {mode === 'ceremony' && (
              <Scissors aria-hidden="true" className={`go-scissors absolute left-1/2 top-[30px] h-14 w-14 -translate-x-1/2 text-[color:var(--go-gold)] ${phase === 'snipping' ? 'go-scissors-snip' : ''} ${isCut ? 'go-scissors-gone' : ''}`} strokeWidth={1.6} />
            )}
          </div>
        </div>

        {mode === 'closed' ? (
          <>
            <p className="mt-4 font-tradition text-xl text-[color:var(--go-cream)] sm:text-2xl">{dateLabel}</p>
            <p className="mt-1 text-sm tracking-[0.2em] text-[color:var(--go-cream)]/75">{timeLabel.toUpperCase()} IST · AN AUSPICIOUS BEGINNING</p>

            {timeUp ? (
              <p className="mt-8 max-w-md text-[color:var(--go-cream)]/85">The lamps are lit and the ribbon will be cut very shortly. Please stay with us.</p>
            ) : (
              <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-4" aria-label={`${left.days} days, ${left.hours} hours, ${left.minutes} minutes to go`} role="timer">
                {[['Days', left.days], ['Hours', left.hours], ['Minutes', left.minutes], ['Seconds', left.seconds]].map(([label, value]) => (
                  <div key={label} className="go-count w-[72px] px-1 py-3 sm:w-24 sm:py-4">
                    <div className="font-tradition text-3xl tabular-nums text-[color:var(--go-gold)] sm:text-4xl" aria-hidden="true">{String(value).padStart(2, '0')}</div>
                    <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.25em] text-[color:var(--go-cream)]/70 sm:text-[10px]" aria-hidden="true">{label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10 w-full"><NotifyMeForm tone="traditional" /></div>

            <p className="mt-10 max-w-xl text-[15px] leading-relaxed text-[color:var(--go-cream)]/85">
              Kanjeevaram silks, pattu half-sarees and cinema-inspired couture — handpicked and readied for you. Our doors open with the lighting of the lamp; we would be honoured by your presence.
            </p>

            <div className="mt-10 w-full max-w-md rounded-2xl border border-[color:var(--go-gold)]/40 bg-black/15 px-5 py-4 text-sm text-[color:var(--go-cream)]/90">
              Already placed an order with us? It is safe and being prepared.{' '}
              <Link to="/track-order" className="font-semibold text-[color:var(--go-gold)] underline underline-offset-4">Track your order</Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[color:var(--go-cream)]/75">
              <a href={`mailto:${email}`} className="underline-offset-4 hover:underline">{email}</a>
              {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">WhatsApp us</a>}
            </div>
            <Link to="/admin" className="mt-10 text-xs uppercase tracking-[0.3em] text-[color:var(--go-cream)]/35 hover:text-[color:var(--go-cream)]/70">Staff sign in</Link>
          </>
        ) : (
          <>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[color:var(--go-cream)]/85">
              {isCut ? 'Thank you for being here. Step inside — the collection is ready for you.' : 'The lamps are lit. Be the one to cut the ribbon and open our doors.'}
            </p>
            {!isCut && (
              <>
                <button type="button" onClick={cutRibbon} disabled={phase !== 'idle'} autoFocus className="go-cta mt-8 inline-flex items-center gap-3 rounded-full px-8 py-4 text-sm font-bold uppercase tracking-[0.25em]">
                  <Scissors aria-hidden="true" size={18} /> Cut the ribbon
                </button>
                <button type="button" onClick={() => onDone?.()} className="mt-5 text-xs uppercase tracking-[0.3em] text-[color:var(--go-cream)]/50 hover:text-[color:var(--go-cream)]">Skip to the shop</button>
              </>
            )}
          </>
        )}
      </main>

      {isCut && <PetalShower />}
      <TempleBorder className="sticky bottom-0 z-[3] rotate-180" />
    </div>
  );
}

// --- Decorations (inline SVG, so the page needs no image downloads) ---

function TempleBorder({ className = '' }) {
  return <div aria-hidden="true" className={`go-temple-border h-3 w-full ${className}`} />;
}

function KolamGround() {
  return (
    <svg aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-[0.09]">
      <defs>
        <pattern id="go-kolam" width="72" height="72" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#F3D58A" strokeWidth="1.3">
            <path d="M36 6 C52 6 66 20 66 36 C66 52 52 66 36 66 C20 66 6 52 6 36 C6 20 20 6 36 6 Z" />
            <path d="M36 18 L54 36 L36 54 L18 36 Z" />
            <path d="M0 0 C12 12 12 24 0 36 M72 0 C60 12 60 24 72 36 M0 72 C12 60 12 48 0 36 M72 72 C60 60 60 48 72 36" />
          </g>
          <g fill="#F3D58A">
            <circle cx="36" cy="36" r="2.4" /><circle cx="36" cy="12" r="1.6" /><circle cx="36" cy="60" r="1.6" /><circle cx="12" cy="36" r="1.6" /><circle cx="60" cy="36" r="1.6" />
            <circle cx="0" cy="0" r="1.6" /><circle cx="72" cy="0" r="1.6" /><circle cx="0" cy="72" r="1.6" /><circle cx="72" cy="72" r="1.6" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#go-kolam)" />
    </svg>
  );
}

// A string of mango leaves with a marigold between each pair, swaying.
function Thoranam() {
  const units = Array.from({ length: 30 }, (_, index) => index);
  return (
    <div aria-hidden="true" className="relative z-[2] -mt-px flex h-[86px] w-full justify-center overflow-hidden">
      <div className="absolute left-0 right-0 top-[6px] h-[3px] bg-gradient-to-r from-[#8A6A2A] via-[#E3B75A] to-[#8A6A2A]" />
      <div className="flex shrink-0">
        {units.map((index) => (
          <div key={index} className="go-sway relative flex w-[54px] shrink-0 justify-center" style={{ animationDelay: `${(index % 7) * -0.45}s` }}>
            {index % 2 === 0 ? <MangoLeaf /> : <Marigold />}
          </div>
        ))}
      </div>
    </div>
  );
}

function MangoLeaf() {
  return (
    <svg viewBox="0 0 40 84" className="mt-[6px] h-[78px] w-[34px]">
      <defs>
        <linearGradient id="go-leaf" x1="0" x2="1">
          <stop offset="0" stopColor="#1F5E2C" /><stop offset="0.55" stopColor="#3F8A3A" /><stop offset="1" stopColor="#1B4F25" />
        </linearGradient>
      </defs>
      <path d="M20 0 C34 18 35 54 20 82 C5 54 6 18 20 0 Z" fill="url(#go-leaf)" />
      <path d="M20 4 L20 78" stroke="#A9CF7A" strokeWidth="1" opacity="0.7" />
      <path d="M20 22 L28 16 M20 34 L30 27 M20 46 L29 40 M20 22 L12 16 M20 34 L10 27 M20 46 L11 40" stroke="#A9CF7A" strokeWidth="0.7" opacity="0.45" />
    </svg>
  );
}

function Marigold() {
  const petals = Array.from({ length: 12 }, (_, index) => index * 30);
  return (
    <svg viewBox="0 0 40 60" className="mt-[2px] h-[54px] w-[36px]">
      <path d="M20 0 L20 14" stroke="#C9A04A" strokeWidth="1.2" />
      <g transform="translate(20 28)">
        {petals.map((angle) => <ellipse key={angle} cx="0" cy="-10" rx="5" ry="8" fill="#F08A12" transform={`rotate(${angle})`} />)}
        {petals.map((angle) => <ellipse key={`i${angle}`} cx="0" cy="-6" rx="3.6" ry="6" fill="#FFB52E" transform={`rotate(${angle + 15})`} />)}
        <circle r="4.5" fill="#E8700A" />
      </g>
      <circle cx="20" cy="50" r="4" fill="#FFD24A" />
      <circle cx="20" cy="57" r="2.6" fill="#F7F1DE" />
    </svg>
  );
}

function Ornament() {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 24" className="mt-5 h-6 w-60">
      <g fill="none" stroke="#E3B75A" strokeWidth="1.2">
        <path d="M4 12 H92" /><path d="M148 12 H236" />
        <path d="M92 12 L100 6 L108 12 L100 18 Z" /><path d="M132 12 L140 6 L148 12 L140 18 Z" />
        <path d="M120 2 C112 8 112 16 120 22 C128 16 128 8 120 2 Z" fill="#E3B75A" fillOpacity="0.3" />
        <path d="M108 12 C112 6 116 6 120 12 C124 6 128 6 132 12" />
      </g>
      <circle cx="120" cy="12" r="2" fill="#E3B75A" />
    </svg>
  );
}

// Brass kuthuvilakku with five wicks (three facing us) and flickering flames.
function Lamp({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 300" className={className}>
      <defs>
        <linearGradient id="go-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#7A5418" /><stop offset="0.35" stopColor="#F2CF74" /><stop offset="0.6" stopColor="#C8952E" /><stop offset="1" stopColor="#6B4512" />
        </linearGradient>
        <radialGradient id="go-glow">
          <stop offset="0" stopColor="#FFD27A" stopOpacity="0.75" /><stop offset="1" stopColor="#FFD27A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="88" r="58" fill="url(#go-glow)" className="go-glow" />
      {/* finial */}
      <path d="M60 18 C66 30 66 38 60 44 C54 38 54 30 60 18 Z" fill="url(#go-brass)" />
      <rect x="56" y="44" width="8" height="40" fill="url(#go-brass)" />
      {/* wick bowl */}
      <path d="M14 98 Q60 128 106 98 L98 92 Q60 112 22 92 Z" fill="url(#go-brass)" />
      <ellipse cx="60" cy="94" rx="40" ry="8" fill="#8C6420" />
      {/* flames */}
      {[22, 60, 98].map((x, index) => (
        <g key={x} className="go-flame" style={{ animationDelay: `${index * -0.37}s`, transformOrigin: `${x}px 92px` }}>
          <path d={`M${x} 64 C${x + 8} 76 ${x + 7} 88 ${x} 92 C${x - 7} 88 ${x - 8} 76 ${x} 64 Z`} fill="#FF9F1C" />
          <path d={`M${x} 74 C${x + 4} 81 ${x + 4} 88 ${x} 91 C${x - 4} 88 ${x - 4} 81 ${x} 74 Z`} fill="#FFF1B8" />
        </g>
      ))}
      {/* stem */}
      <path d="M54 112 H66 L64 150 C72 156 72 166 64 170 L66 228 H54 L56 170 C48 166 48 156 56 150 Z" fill="url(#go-brass)" />
      {/* base */}
      <path d="M34 236 Q60 222 86 236 L92 252 H28 Z" fill="url(#go-brass)" />
      <path d="M18 254 H102 Q108 266 98 272 H22 Q12 266 18 254 Z" fill="url(#go-brass)" />
      <ellipse cx="60" cy="276" rx="50" ry="6" fill="#000" opacity="0.25" />
    </svg>
  );
}

function Bow({ className = '', label }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 150 140" className={className}>
      <defs>
        <linearGradient id="go-silk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E0394E" /><stop offset="0.5" stopColor="#B5162B" /><stop offset="1" stopColor="#7C0A19" />
        </linearGradient>
      </defs>
      {/* tails */}
      <path d="M66 46 L40 120 L52 114 L58 128 L74 52 Z" fill="url(#go-silk)" stroke="#E3B75A" strokeWidth="1" />
      <path d="M84 46 L110 120 L98 114 L92 128 L76 52 Z" fill="url(#go-silk)" stroke="#E3B75A" strokeWidth="1" />
      {/* loops */}
      <path d="M75 40 C50 4 6 14 14 40 C6 66 50 76 75 40 Z" fill="url(#go-silk)" stroke="#E3B75A" strokeWidth="1.2" />
      <path d="M75 40 C100 4 144 14 136 40 C144 66 100 76 75 40 Z" fill="url(#go-silk)" stroke="#E3B75A" strokeWidth="1.2" />
      <path d="M30 32 C44 28 58 32 70 40 M120 32 C106 28 92 32 80 40" stroke="#F58C9A" strokeWidth="1.4" fill="none" opacity="0.6" />
      {/* knot with a gold medallion */}
      <circle cx="75" cy="40" r="17" fill="#C8952E" stroke="#F2CF74" strokeWidth="2" />
      <circle cx="75" cy="40" r="12.5" fill="none" stroke="#7A5418" strokeWidth="0.8" strokeDasharray="2 2" />
      {label && <text x="75" y="44" textAnchor="middle" fontFamily="Marcellus, serif" fontSize="9.5" fill="#4A0A14">{label}</text>}
    </svg>
  );
}

// Marigold, rose and jasmine petals drifting down once the ribbon is cut.
function PetalShower() {
  const petals = useMemo(() => Array.from({ length: 56 }, (_, index) => {
    const seed = Math.sin(index * 12.9898) * 43758.5453;
    const rand = seed - Math.floor(seed);
    const rand2 = (Math.sin(index * 78.233) * 12345.678) % 1;
    return {
      left: `${(index * 37 + rand * 30) % 100}%`,
      delay: `${(rand * 1.6).toFixed(2)}s`,
      duration: `${(3.6 + Math.abs(rand2) * 3).toFixed(2)}s`,
      size: 8 + Math.round(rand * 9),
      color: ['#F08A12', '#FFB52E', '#D7263D', '#FFF6E0', '#F5C542'][index % 5],
      drift: `${Math.round((rand - 0.5) * 160)}px`,
    };
  }), []);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[4] overflow-hidden">
      {petals.map((petal, index) => (
        <span
          key={index}
          className="go-petal absolute -top-6 block rounded-[60%_0_60%_0]"
          style={{ left: petal.left, width: petal.size, height: petal.size * 1.3, background: petal.color, animationDelay: petal.delay, animationDuration: petal.duration, '--go-drift': petal.drift }}
        />
      ))}
    </div>
  );
}
