'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Send, LoaderCircle, CircleCheck, RotateCcw } from 'lucide-react';
import { BUDGET_RANGES } from '@/lib/constants';

const EMPTY = { name: '', email: '', phone: '', service: '', budget: '', details: '', website: '' };

export default function ContactForm({ services = [] }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [message, setMessage] = useState('');
  const startedAt = useRef(Date.now());

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const local = {};
    if (form.name.trim().length < 2) local.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) local.email = 'Please enter a valid email.';
    if (form.details.trim().length < 20) local.details = 'Tell me a bit more (at least 20 characters).';
    if (Object.keys(local).length) { setErrors(local); return; }
    setStatus('sending');
    setMessage('');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, startedAt: startedAt.current }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.details || {});
        setMessage(data.error || 'Something went wrong. Please try again.');
        setStatus('error');
        return;
      }
      setStatus('sent');
      setForm(EMPTY);
    } catch {
      setMessage('Network error — please check your connection and try again.');
      setStatus('error');
    }
  };

  const field = (k, label, props = {}, el = 'input') => {
    const El = el;
    return (
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{label}{props.required && <span className="text-flare-400"> *</span>}</span>
        <El className={`field ${errors[k] ? '!border-flare-500' : ''}`} value={form[k]} onChange={set(k)} aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `${k}-err` : undefined} {...props} />
        {errors[k] && <span id={`${k}-err`} className="mt-1 block text-xs text-flare-400">{errors[k]}</span>}
      </label>
    );
  };

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-6 shadow-card sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'sent' ? (
          <m.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex min-h-[460px] flex-col items-center justify-center text-center" role="status">
            <m.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
              className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-aqua-500 text-white shadow-glow">
              <CircleCheck className="h-10 w-10" />
            </m.div>
            <h3 className="mt-6 font-display text-2xl font-bold">Message received!</h3>
            <p className="mt-2 max-w-sm text-muted">Thanks for reaching out. I will reply within one business day — usually much sooner.</p>
            <button type="button" onClick={() => { setStatus('idle'); startedAt.current = Date.now(); }} className="btn-ghost mt-6"><RotateCcw className="h-4 w-4" /> Send another message</button>
          </m.div>
        ) : (
          <m.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-4 sm:grid-cols-2">
            {field('name', 'Full name', { required: true, autoComplete: 'name', maxLength: 120, placeholder: 'Your name' })}
            {field('email', 'Email', { required: true, type: 'email', autoComplete: 'email', maxLength: 160, placeholder: 'you@company.com' })}
            {field('phone', 'Phone / WhatsApp', { type: 'tel', autoComplete: 'tel', maxLength: 40, placeholder: '+92 3xx xxxxxxx' })}
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Service needed</span>
              <select className="field" value={form.service} onChange={set('service')}>
                <option value="">Select a service</option>
                {services.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
                <option value="Something else">Something else</option>
              </select>
            </label>
            <fieldset className="block sm:col-span-2">
              <legend className="mb-1.5 block text-sm font-medium">Budget range</legend>
              <div className="flex flex-wrap gap-2">
                {BUDGET_RANGES.map((b) => (
                  <button key={b} type="button" onClick={() => setForm((f) => ({ ...f, budget: f.budget === b ? '' : b }))} aria-pressed={form.budget === b}
                    className={`rounded-full border px-3.5 py-1.5 text-sm transition ${form.budget === b ? 'border-transparent bg-gradient-to-r from-brand-600 to-aqua-500 text-white' : 'border-line text-muted hover:text-[var(--fg)]'}`}>
                    {b}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="sm:col-span-2">{field('details', 'Project details', { required: true, rows: 5, maxLength: 5000, placeholder: 'What do you want to build or automate? Any deadline, systems involved (e.g. SAP B1 version), or links?' }, 'textarea')}</div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden="true" />
            {status === 'error' && message && <p className="text-sm text-flare-400 sm:col-span-2" role="alert">{message}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <p className="text-xs text-muted">Your details are only used to reply to you.</p>
              <button type="submit" disabled={status === 'sending'} data-magnetic className="btn-primary px-7 py-3">
                {status === 'sending' ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Sending…</> : <>Send inquiry <Send className="h-4 w-4" /></>}
              </button>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
