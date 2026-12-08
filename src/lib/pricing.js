// Shared, side-effect-free order math used by both the client (for display)
// and the server (as the source of truth). Keeping this in one place means
// the number a customer sees in the cart is guaranteed to match what the
// server charges and stores.

/**
 * @param {{items: {price:number, qty:number}[], taxRatePercent?: number, shippingFee?: number, freeShippingThreshold?: number|null, discountAmount?: number}} input
 */
export function calculateOrderTotals({ items, taxRatePercent = 0, shippingFee = 0, freeShippingThreshold = null, discountAmount = 0 }) {
  // A unit's price includes any ready-to-wear add-ons (fall & pico, stitching…).
  const subtotal = (items || []).reduce((sum, item) => sum + (Number(item.price || 0) + Number(item.addonsTotal || 0)) * Number(item.qty || 0), 0);
  // Free-shipping eligibility is based on the pre-discount subtotal — a
  // coupon shouldn't unexpectedly strip away shipping you'd already earned.
  const qualifiesForFreeShipping = freeShippingThreshold != null && subtotal >= Number(freeShippingThreshold);
  const shipping = qualifiesForFreeShipping ? 0 : Number(shippingFee) || 0;
  // Never let a discount exceed the subtotal (no negative pre-tax total).
  const discount = Math.min(Number(discountAmount) || 0, subtotal);
  const taxableSubtotal = subtotal - discount;
  const tax = Math.round(taxableSubtotal * (Number(taxRatePercent) || 0)) / 100;
  const total = Math.round((taxableSubtotal + shipping + tax) * 100) / 100;
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    shipping: Math.round(shipping * 100) / 100,
    tax,
    total,
  };
}

// --- Shipping by location ---
// Store settings keep optional per-country and per-state rates next to the
// default fee:
//   pricing.shippingRates = { IN: { fee: 80, states: { 'Tamil Nadu': 50 } }, SG: { fee: 900 } }
// The most specific rate wins: the state's, then the country's, then the
// default shipping fee. A blank (null) rate means "use the next one up".
const isRate = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;

export function shippingFeeFor(pricing = {}, { country, state } = {}) {
  const zone = pricing?.shippingRates?.[country];
  if (isRate(zone?.states?.[state])) return zone.states[state];
  if (isRate(zone?.fee)) return zone.fee;
  return Number(pricing?.shippingFee) || 0;
}

// Whether any country or state has its own rate (then the cart can't know the
// shipping until the address is entered).
export function hasLocationRates(pricing = {}) {
  return Object.values(pricing?.shippingRates || {}).some((zone) => isRate(zone?.fee) || Object.values(zone?.states || {}).some(isRate));
}

// Cleans what the admin saved: keeps only shippable countries and their known
// states, turns blanks into "not set", and flags negative or non-numeric fees.
export function validateShippingRates(raw, countries = {}) {
  const rates = {};
  const errors = {};
  const toRate = (value) => (value === '' || value === null || value === undefined ? null : Number(value));
  for (const [code, zone] of Object.entries(raw && typeof raw === 'object' ? raw : {})) {
    const country = countries[code];
    if (!country || !zone || typeof zone !== 'object') continue;
    const fee = toRate(zone.fee);
    if (fee !== null && !isRate(fee)) errors[`shippingRates.${code}`] = `Enter 0 or more for ${country.name}.`;
    const states = {};
    for (const [name, value] of Object.entries(zone.states && typeof zone.states === 'object' ? zone.states : {})) {
      if (!country.states?.includes(name)) continue;
      const stateFee = toRate(value);
      if (stateFee === null) continue;
      if (!isRate(stateFee)) errors[`shippingRates.${code}`] = `Enter 0 or more for ${name}.`;
      else states[name] = Math.round(stateFee * 100) / 100;
    }
    const cleaned = {};
    if (isRate(fee)) cleaned.fee = Math.round(fee * 100) / 100;
    if (Object.keys(states).length) cleaned.states = states;
    if (Object.keys(cleaned).length) rates[code] = cleaned;
  }
  return { rates, errors };
}
