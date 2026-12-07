'use client';

import { useDeferredValue, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { Bold, Italic, Heading2, Heading3, Link2, List, ListOrdered, Quote, Code, Image as ImageIcon, Table, Minus, Eye, PenLine, Columns2, LoaderCircle } from 'lucide-react';
import { renderMarkdown } from '@/lib/markdown-core';
import { uploadFile } from '@/lib/admin-client';
import { useToast } from './ui';

// Markdown editor with toolbar, keyboard shortcuts, image upload (button, paste or
// drag & drop) and a live preview styled exactly like the public article page.
export default function MarkdownEditor({ value, onChange, error }) {
  const toast = useToast();
  const ta = useRef(null);
  const file = useRef(null);
  const [mode, setMode] = useState('split'); // write | preview | split
  const [uploading, setUploading] = useState(false);
  const deferred = useDeferredValue(value);
  const html = useMemo(() => (mode === 'write' ? '' : renderMarkdown(deferred).html), [deferred, mode]);
  const words = useMemo(() => String(value || '').split(/\s+/).filter(Boolean).length, [value]);

  // Replace the selection with before+selected+after (or a placeholder).
  const wrap = (before, after = before, placeholder = 'text') => {
    const el = ta.current;
    const { selectionStart: s, selectionEnd: e } = el;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length); });
  };
  // Prefix every selected line (lists, quotes, headings).
  const prefix = (fn) => {
    const el = ta.current;
    const { selectionStart: s, selectionEnd: e } = el;
    const start = value.lastIndexOf('\n', s - 1) + 1;
    const end = value.indexOf('\n', e) === -1 ? value.length : value.indexOf('\n', e);
    const lines = value.slice(start, end).split('\n').map((l, i) => fn(l, i));
    const block = lines.join('\n');
    onChange(value.slice(0, start) + block + value.slice(end));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start, start + block.length); });
  };
  const insert = (text) => {
    const el = ta.current;
    const s = el.selectionStart;
    const pad = s > 0 && value[s - 1] !== '\n' ? '\n\n' : '';
    const next = value.slice(0, s) + pad + text + value.slice(el.selectionEnd);
    onChange(next);
    requestAnimationFrame(() => { el.focus(); const p = s + pad.length + text.length; el.setSelectionRange(p, p); });
  };

  const uploadImage = async (f) => {
    if (!f || !f.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const r = await uploadFile(f, 'image');
      const alt = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      insert(`![${alt}](${r.url})\n`);
      toast.success('Image uploaded and inserted.');
    } catch (e) { toast.error(e.message); } finally { setUploading(false); }
  };

  const tools = [
    { icon: Bold, label: 'Bold (Ctrl+B)', run: () => wrap('**', '**', 'bold text') },
    { icon: Italic, label: 'Italic (Ctrl+I)', run: () => wrap('_', '_', 'italic text') },
    { icon: Heading2, label: 'Heading', run: () => prefix((l) => `## ${l.replace(/^#+\s*/, '')}`) },
    { icon: Heading3, label: 'Sub-heading', run: () => prefix((l) => `### ${l.replace(/^#+\s*/, '')}`) },
    { icon: Link2, label: 'Link (Ctrl+K)', run: () => wrap('[', '](https://)', 'link text') },
    { icon: List, label: 'Bullet list', run: () => prefix((l) => `- ${l.replace(/^[-*]\s+/, '')}`) },
    { icon: ListOrdered, label: 'Numbered list', run: () => prefix((l, i) => `${i + 1}. ${l.replace(/^\d+\.\s+/, '')}`) },
    { icon: Quote, label: 'Quote', run: () => prefix((l) => `> ${l.replace(/^>\s*/, '')}`) },
    { icon: Code, label: 'Code', run: () => (ta.current.value.slice(ta.current.selectionStart, ta.current.selectionEnd).includes('\n') ? wrap('```\n', '\n```', 'code') : wrap('`', '`', 'code')) },
    { icon: Table, label: 'Table', run: () => insert('| Column | Column |\n|---|---|\n| Value | Value |\n') },
    { icon: Minus, label: 'Divider', run: () => insert('---\n') },
  ];

  const onKeyDown = (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'b') { e.preventDefault(); tools[0].run(); }
    if (k === 'i') { e.preventDefault(); tools[1].run(); }
    if (k === 'k') { e.preventDefault(); tools[4].run(); }
  };

  return (
    <div className={clsx('overflow-hidden rounded-2xl border bg-ink-950/60', error ? 'border-rose-500/60' : 'border-white/10')}>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-white/[0.07] bg-ink-900/80 px-2 py-1.5">
        {tools.map((t) => (
          <button key={t.label} type="button" onClick={t.run} title={t.label} aria-label={t.label} disabled={mode === 'preview'}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-30"><t.icon className="h-4 w-4" /></button>
        ))}
        <button type="button" onClick={() => file.current?.click()} title="Upload image" aria-label="Upload image" disabled={uploading || mode === 'preview'}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-30">{uploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}</button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { uploadImage(e.target.files?.[0]); e.target.value = ''; }} />
        <div className="ml-auto flex rounded-lg bg-white/5 p-0.5">
          {[['write', PenLine, 'Write'], ['split', Columns2, 'Split'], ['preview', Eye, 'Preview']].map(([m, Icon, label]) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={clsx('flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition', mode === m ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white', m === 'split' && 'hidden lg:flex')}>
              <Icon className="h-3.5 w-3.5" />{label}
            </button>
          ))}
        </div>
      </div>
      <div className={clsx('grid', mode === 'split' && 'lg:grid-cols-2')}>
        <textarea ref={ta} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown} spellCheck
          onPaste={(e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); uploadImage(f); } }}
          onDrop={(e) => { const f = e.dataTransfer?.files?.[0]; if (f?.type.startsWith('image/')) { e.preventDefault(); uploadImage(f); } }}
          placeholder={'Write your article in Markdown…\n\n## A heading\n\nA paragraph with **bold** text and a [link](https://example.com).\n\n- A bullet point'}
          aria-label="Article content (Markdown)"
          className={clsx('min-h-[520px] w-full resize-y bg-transparent p-5 font-mono text-[13.5px] leading-relaxed text-slate-100 outline-none placeholder:text-slate-600', mode === 'preview' && 'hidden', mode === 'split' && 'lg:border-r lg:border-white/[0.07]')} />
        {mode !== 'write' && (
          <div className={clsx('dark max-h-[720px] min-h-[520px] overflow-y-auto bg-[#070915] p-6 [--bg:#070915] [--fg:#eef0fb] [--line:rgba(255,255,255,.08)] [--muted:#9aa2c7]', mode === 'split' && 'max-lg:hidden')}>
            {value.trim() ? <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-sm text-slate-500">The preview appears here as you type.</p>}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2 text-[11px] text-slate-500">
        <span>Markdown · Ctrl+B bold · Ctrl+I italic · Ctrl+K link · paste or drop images to upload</span>
        <span>{words.toLocaleString()} words · {Math.max(1, Math.round(words / 220))} min read</span>
      </div>
    </div>
  );
}
