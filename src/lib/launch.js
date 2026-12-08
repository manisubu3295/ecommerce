// Store opening ("launch") rules, shared by the storefront (what a visitor
// sees) and the API (whether checkout accepts orders), so both always agree.
//
// Saved as the `launch` store setting:
//   { open: boolean, date: 'YYYY-MM-DD', time: 'HH:MM', autoOpen: boolean, style }
// - open: the owner has opened the store by hand (Store settings).
// - date/time: the announced opening, in India time (IST, UTC+05:30). It is
//   shown on the "Grand opening" page and drives its countdown.
// - autoOpen: also open by itself once that moment arrives.
// - style: the look of the Grand Opening page, one of LAUNCH_STYLES.
//
// No setting saved yet means closed, opening on DEFAULT_LAUNCH.date.

export const LAUNCH_STYLES = ['traditional', 'modern'];
export const DEFAULT_LAUNCH = Object.freeze({ open: false, date: '2027-01-14', time: '09:00', autoOpen: false, style: 'traditional' });

// How long after opening a first-time visitor still gets the ribbon-cutting.
export const CEREMONY_DAYS = 30;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function launchSettings(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    open: value.open === true,
    date: DATE_PATTERN.test(value.date || '') ? value.date : DEFAULT_LAUNCH.date,
    time: TIME_PATTERN.test(value.time || '') ? value.time : DEFAULT_LAUNCH.time,
    autoOpen: value.autoOpen === true,
    style: LAUNCH_STYLES.includes(value.style) ? value.style : DEFAULT_LAUNCH.style,
  };
}

// The announced opening as a Date (the date/time are India time).
export function launchMoment(raw) {
  const { date, time } = launchSettings(raw);
  return new Date(`${date}T${time}:00+05:30`);
}

export function isStoreOpen(raw, now = new Date()) {
  const launch = launchSettings(raw);
  if (launch.open) return true;
  return launch.autoOpen && now.getTime() >= launchMoment(launch).getTime();
}

// Whether a first-time visitor to an open store should see the ceremony.
export function ceremonyActive(raw, now = new Date()) {
  if (!isStoreOpen(raw, now)) return false;
  return now.getTime() < launchMoment(raw).getTime() + CEREMONY_DAYS * 24 * 60 * 60 * 1000;
}

export function validateLaunchSettings(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  const errors = {};
  if (!DATE_PATTERN.test(value.date || '') || Number.isNaN(new Date(`${value.date}T00:00:00+05:30`).getTime())) errors.date = 'Choose the opening date.';
  if (!TIME_PATTERN.test(value.time || '')) errors.time = 'Choose the opening time.';
  return { launch: launchSettings(value), errors };
}

export function formatLaunchDate(raw, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...options }).format(launchMoment(raw));
}

// Days/hours/minutes/seconds left until the opening (all zero once it's past).
export function countdown(raw, now = new Date()) {
  let seconds = Math.max(0, Math.floor((launchMoment(raw).getTime() - now.getTime()) / 1000));
  const days = Math.floor(seconds / 86400); seconds -= days * 86400;
  const hours = Math.floor(seconds / 3600); seconds -= hours * 3600;
  const minutes = Math.floor(seconds / 60); seconds -= minutes * 60;
  return { days, hours, minutes, seconds };
}
