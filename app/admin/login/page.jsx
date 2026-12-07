'use client';

import { useState } from 'react';
import { LoaderCircle, LockKeyhole } from 'lucide-react';
import { api } from '@/lib/admin-client';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/api/auth/login', { method: 'POST', body: form });
      const next = new URLSearchParams(window.location.search).get('next');
      window.location.href = next && next.startsWith('/admin') ? next : '/admin';
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="aurora pointer-events-none absolute inset-0" />
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-ink-900/80 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 via-aqua-500 to-flare-500 text-white"><LockKeyhole className="h-5 w-5" /></span>
          <div><h1 className="font-display text-xl font-bold text-white">Admin sign in</h1><p className="text-xs text-slate-400">codebymamoon.com</p></div>
        </div>
        <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Email</span>
          <input type="email" autoComplete="username" required autoFocus value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-white/10 bg-ink-950/60 px-3.5 py-2.5 text-sm text-white outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/15" />
        </label>
        <label className="mt-4 block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Password</span>
          <input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-white/10 bg-ink-950/60 px-3.5 py-2.5 text-sm text-white outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/15" />
        </label>
        {error && <p className="mt-4 rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-300" role="alert">{error}</p>}
        <button type="submit" disabled={busy} className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-aqua-500 font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
          {busy && <LoaderCircle className="h-4 w-4 animate-spin" />} Sign in
        </button>
      </form>
    </div>
  );
}
