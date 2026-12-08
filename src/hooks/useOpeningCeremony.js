import { useEffect, useMemo, useRef, useState } from 'react';
import { countdown } from '../lib/launch.js';

// Shared by every Grand Opening style: the live countdown (closed mode), the
// 60-second settings poll, and the ribbon-cut sequence (ceremony mode):
// idle → snipping → cut → leaving → onDone().
export function useOpeningCeremony({ mode, launch, onDone, onRefresh, timing = { cut: 850, leave: 4200, done: 5100 } }) {
  const [phase, setPhase] = useState('idle');
  const [now, setNow] = useState(() => new Date());
  const timers = useRef([]);
  const reducedMotion = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);

  useEffect(() => {
    if (mode !== 'closed') return undefined;
    const tick = setInterval(() => setNow(new Date()), 1000);
    // Pick up the owner opening the store by hand while people wait.
    const poll = onRefresh ? setInterval(onRefresh, 60 * 1000) : null;
    return () => { clearInterval(tick); if (poll) clearInterval(poll); };
  }, [mode, onRefresh]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const cutRibbon = () => {
    if (phase !== 'idle') return;
    if (reducedMotion) { onDone?.(); return; }
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    setPhase('snipping');
    later(() => setPhase('cut'), timing.cut);
    later(() => setPhase('leaving'), timing.leave);
    later(() => onDone?.(), timing.done);
  };

  const left = countdown(launch, now);
  return {
    phase,
    isCut: phase === 'cut' || phase === 'leaving',
    left,
    timeUp: Object.values(left).every((value) => value === 0),
    cutRibbon,
  };
}
