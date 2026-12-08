import React, { useState } from 'react';
import { Bell, Check } from 'lucide-react';

// "Notify me" on the Grand Opening page: one field for an email address or a
// WhatsApp number. tone="traditional" (gold on maroon) or "modern" (ink on ivory).
export default function NotifyMeForm({ tone = 'traditional' }) {
  const [contact, setContact] = useState('');
  const [state, setState] = useState({ status: 'idle', message: '' });
  const modern = tone === 'modern';

  const submit = async (event) => {
    event.preventDefault();
    if (!contact.trim()) { setState({ status: 'error', message: 'Enter your email or a WhatsApp number.' }); return; }
    setState({ status: 'saving', message: '' });
    const response = await fetch('/api/launch/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contact }) }).catch(() => null);
    const body = response ? await response.json().catch(() => ({})) : {};
    if (!response?.ok) { setState({ status: 'error', message: body.error || 'Something went wrong. Please try again.' }); return; }
    setState({ status: 'done', message: body.via === 'email' ? 'You’re on the list. Check your inbox — we’ll email you the moment we open.' : 'You’re on the list. We’ll message you on WhatsApp when we open.' });
  };

  const wrap = modern ? 'mo-glass p-2' : 'rounded-full border border-[color:var(--go-gold)]/50 bg-black/20 p-1.5';
  const inputClass = modern
    ? 'min-w-0 flex-1 bg-transparent px-4 py-3 text-[15px] text-[color:var(--mo-ink)] placeholder:text-[color:var(--mo-muted)] outline-none'
    : 'min-w-0 flex-1 bg-transparent px-4 py-2.5 text-[15px] text-[color:var(--go-cream)] placeholder:text-[color:var(--go-cream)]/50 outline-none';
  const buttonClass = modern ? 'mo-cta rounded-full px-5 py-3 text-sm font-semibold' : 'go-cta rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em]';
  const textColor = modern ? 'text-[color:var(--mo-ink)]' : 'text-[color:var(--go-cream)]';

  if (state.status === 'done') {
    return <p className={`mx-auto flex max-w-md items-center justify-center gap-2 text-[15px] ${textColor}`} role="status"><Check size={18} aria-hidden="true" className="shrink-0" /> {state.message}</p>;
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-md" noValidate>
      <p className={`mb-3 text-sm ${modern ? 'text-[color:var(--mo-muted)]' : 'text-[color:var(--go-cream)]/80'}`}>Be the first to know when the doors open.</p>
      <div className={`flex items-center gap-2 ${wrap}`}>
        <label htmlFor={`notify-${tone}`} className="sr-only">Email or WhatsApp number</label>
        <input id={`notify-${tone}`} value={contact} onChange={(event) => setContact(event.target.value)} placeholder="Email or WhatsApp number" autoComplete="email" className={inputClass} aria-invalid={state.status === 'error' || undefined} aria-describedby={state.status === 'error' ? `notify-${tone}-error` : undefined} />
        <button type="submit" disabled={state.status === 'saving'} className={`inline-flex shrink-0 items-center gap-2 disabled:opacity-60 ${buttonClass}`}>
          <Bell size={15} aria-hidden="true" /> {state.status === 'saving' ? 'Saving…' : 'Notify me'}
        </button>
      </div>
      {state.status === 'error' && <p id={`notify-${tone}-error`} className={`mt-2 text-sm ${modern ? 'text-[color:var(--mo-rose)]' : 'text-[#F5B7B1]'}`} role="alert">{state.message}</p>}
    </form>
  );
}
