'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { X, LoaderCircle, ImagePlus, Trash2, FileText, UploadCloud, CircleCheck, CircleAlert } from 'lucide-react';
import { uploadFile } from '@/lib/admin-client';

export function Button({ variant = 'primary', size = 'md', loading, className, children, ...props }) {
  const v = {
    primary: 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-sm hover:brightness-110',
    secondary: 'border border-white/10 bg-white/5 text-slate-100 hover:bg-white/10',
    ghost: 'text-slate-300 hover:bg-white/5 hover:text-white',
    danger: 'bg-rose-600 text-white hover:bg-rose-500',
  }[variant];
  const s = { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm', lg: 'h-11 px-5 text-sm' }[size];
  return (
    <button className={clsx('inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:cursor-not-allowed disabled:opacity-50', v, s, className)} disabled={loading || props.disabled} {...props}>
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export const inputCls = 'w-full rounded-xl border border-white/10 bg-ink-950/60 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-500/15';

export function Field({ label, hint, error, children, className }) {
  return (
    <label className={clsx('block', className)}>
      {label && <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>}
      {children}
      {error ? <span className="mt-1 block text-xs text-rose-400">{error}</span> : hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export const Input = ({ className, ...p }) => <input className={clsx(inputCls, className)} {...p} />;
export const Textarea = ({ className, ...p }) => <textarea className={clsx(inputCls, 'min-h-[96px] leading-relaxed', className)} {...p} />;
export const Select = ({ className, children, ...p }) => <select className={clsx(inputCls, 'pr-8', className)} {...p}>{children}</select>;

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={clsx('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50', checked ? 'bg-brand-500' : 'bg-white/15')}>
      <span className={clsx('inline-block h-5 w-5 rounded-full bg-white shadow transition', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  );
}

export function Card({ className, children, ...p }) {
  return <div className={clsx('rounded-2xl border border-white/[0.07] bg-ink-900/70', className)} {...p}>{children}</div>;
}

export function Badge({ color = 'slate', children, className }) {
  const c = {
    slate: 'bg-white/10 text-slate-300', violet: 'bg-brand-500/15 text-brand-300', green: 'bg-emerald-500/15 text-emerald-300',
    amber: 'bg-amber-500/15 text-amber-300', red: 'bg-rose-500/15 text-rose-300', aqua: 'bg-aqua-500/15 text-aqua-300',
  }[color];
  return <span className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', c, className)}>{children}</span>;
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export const Skeleton = ({ className }) => <div className={clsx('animate-pulse rounded-xl bg-white/[0.06]', className)} />;

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {Icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-slate-400"><Icon className="h-6 w-6" /></div>}
      <p className="font-semibold text-white">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-400">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" aria-label="Close" tabIndex={-1} className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className={clsx('relative flex max-h-[94vh] w-full flex-col rounded-t-3xl border border-white/10 bg-ink-900 shadow-2xl sm:rounded-3xl', wide ? 'max-w-4xl' : 'max-w-lg')}>
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-4">
          <h2 className="font-display text-lg font-bold text-white">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-white/[0.07] px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, text, confirmLabel = 'Delete', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant="danger" loading={busy} onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); } }}>{confirmLabel}</Button></>}>
      <p className="text-sm text-slate-300">{text}</p>
    </Modal>
  );
}

// Comma/Enter separated tags.
export function TagInput({ value = [], onChange, placeholder, suggestions = [] }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean).filter((s) => !value.includes(s));
    if (parts.length) onChange([...value, ...parts]);
    setText('');
  };
  return (
    <div className={clsx(inputCls, 'flex flex-wrap gap-1.5 py-2')}>
      {value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded-lg bg-brand-500/15 px-2 py-0.5 text-xs font-medium text-brand-200">
          {t}<button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove ${t}`} className="text-brand-300 hover:text-white"><X className="h-3 w-3" /></button>
        </span>
      ))}
      <input value={text} onChange={(e) => setText(e.target.value)} list={suggestions.length ? 'tag-suggestions' : undefined}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text); } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1)); }}
        onBlur={() => text && add(text)} placeholder={value.length ? '' : placeholder} className="min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500" />
      {suggestions.length > 0 && <datalist id="tag-suggestions">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
    </div>
  );
}

// Drag & drop uploader with live preview and progress. kind: image | avatar | document
export function Uploader({ value, onChange, kind = 'image', label = 'Upload image', aspect = 'aspect-[16/10]', className }) {
  const toast = useToast();
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState(null);
  const [preview, setPreview] = useState(null);
  const isDoc = kind === 'document';

  const handle = async (file) => {
    if (!file) return;
    if (!isDoc && !file.type.startsWith('image/')) return toast.error('Please choose an image file.');
    if (isDoc && file.type !== 'application/pdf') return toast.error('Please choose a PDF file.');
    if (!isDoc) setPreview(URL.createObjectURL(file));
    setProgress(0);
    try {
      const r = await uploadFile(file, kind, setProgress);
      onChange(r.url);
      toast.success(isDoc ? 'PDF uploaded.' : `Image uploaded (${Math.round(r.bytes / 1024)} KB, optimised to WebP).`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setProgress(null);
      setPreview(null);
    }
  };

  const shown = preview || value;
  return (
    <div className={className}>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files?.[0]); }}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current?.click(); } }}
        role="button" tabIndex={0} aria-label={label}
        className={clsx('group relative flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition', isDoc ? 'min-h-[88px]' : aspect, drag ? 'border-brand-400 bg-brand-500/10' : 'border-white/10 bg-ink-950/50 hover:border-brand-400/60')}>
        {shown && !isDoc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : isDoc && value ? (
          <div className="flex items-center gap-3 px-4 text-sm text-slate-200"><FileText className="h-6 w-6 text-brand-300" /> <span className="truncate">{value.split('/').pop()}</span></div>
        ) : (
          <div className="flex flex-col items-center gap-2 p-4 text-center text-slate-400">
            {isDoc ? <UploadCloud className="h-6 w-6" /> : <ImagePlus className="h-7 w-7" />}
            <span className="text-sm font-medium">{label}</span>
            <span className="text-xs text-slate-500">Drag & drop or click · {isDoc ? 'PDF' : 'JPG, PNG, WebP'}</span>
          </div>
        )}
        {shown && !isDoc && progress === null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">Replace image</div>
        )}
        {progress !== null && (
          <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full bg-gradient-to-r from-brand-400 to-aqua-400 transition-all" style={{ width: `${progress}%` }} /></div>
            <p className="mt-1 text-center text-[11px] text-white">{progress < 100 ? `Uploading ${progress}%` : 'Optimising…'}</p>
          </div>
        )}
      </div>
      <input ref={input} type="file" hidden accept={isDoc ? 'application/pdf' : 'image/jpeg,image/png,image/webp,image/avif,image/gif'} onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      {value && (
        <div className="mt-2 flex items-center gap-2">
          <Input value={value} onChange={(e) => onChange(e.target.value)} className="!py-1.5 text-xs" aria-label={`${label} URL`} />
          <button type="button" onClick={() => onChange('')} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-rose-400" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}

// Toasts
const ToastCtx = createContext(null);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((type, text) => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, type, text }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), type === 'error' ? 6000 : 3500);
  }, []);
  const api = useRef({ success: (t) => push('success', t), error: (t) => push('error', t) });
  return (
    <ToastCtx.Provider value={api.current}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={clsx('pointer-events-auto flex items-start gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl backdrop-blur', t.type === 'error' ? 'border-rose-500/30 bg-rose-950/90 text-rose-100' : 'border-emerald-500/30 bg-emerald-950/90 text-emerald-100')}>
            {t.type === 'error' ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
