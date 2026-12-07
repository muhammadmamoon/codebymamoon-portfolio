'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Send, EyeOff, ExternalLink } from 'lucide-react';
import { api, invalidate, setCached, useUnsaved } from '@/lib/admin-client';
import { slugify } from '@/lib/constants';
import { Badge, Button, Card, Field, Input, Textarea, TagInput, Uploader, useToast } from './ui';
import MarkdownEditor from './MarkdownEditor';

export const EMPTY_POST = { title: '', slug: '', excerpt: '', content: '', coverImage: '', tags: [], published: false, metaTitle: '', metaDescription: '' };
const TAGS = ['n8n', 'Automation', 'AI Agents', 'SAP Business One', 'HANA', 'Crystal Reports', 'Integration', 'Next.js', 'MySQL', 'Case Study', 'E-commerce'];

export default function PostEditor({ initial }) {
  const toast = useToast();
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial._id));
  const isNew = !initial._id;
  const dirty = JSON.stringify(p) !== saved;
  useUnsaved(dirty);
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));

  const save = useCallback(async (publish) => {
    const body = { ...p, published: publish === undefined ? p.published : publish };
    setBusy(publish === true ? 'publish' : publish === false && p.published ? 'unpublish' : 'save');
    setErrors({});
    try {
      const r = await api(isNew ? '/api/admin/posts' : `/api/admin/posts/${p._id}`, { method: isNew ? 'POST' : 'PUT', body });
      const item = { ...EMPTY_POST, ...r.item };
      setP(item);
      setSaved(JSON.stringify(item));
      invalidate('/api/admin/posts');
      invalidate('/api/admin/stats');
      setCached(`/api/admin/posts/${item._id}`, { item });
      toast.success(item.published ? (publish === true ? 'Published! Your article is live.' : 'Saved — live article updated.') : 'Draft saved.');
      if (isNew) router.replace(`/admin/blog/${item._id}`);
    } catch (e) { setErrors(e.details || {}); toast.error(e.message); } finally { setBusy(null); }
  }, [p, isNew, router, toast]);

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const h = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!busy) save(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [save, busy]);

  const metaTitle = p.metaTitle || p.title || 'Article title';
  const metaDesc = p.metaDescription || p.excerpt || 'Add an excerpt or meta description.';
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"><ArrowLeft className="h-4 w-4" /> Articles</Link>
        <Badge color={p.published ? 'green' : 'amber'}>{p.published ? 'Published' : 'Draft'}</Badge>
        {dirty && <span className="text-xs text-amber-300">Unsaved changes</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          {p.published && !isNew && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm text-slate-300 hover:bg-white/5"><ExternalLink className="h-4 w-4" /> View</a>}
          {p.published
            ? <Button variant="secondary" onClick={() => save(false)} loading={busy === 'unpublish'} disabled={Boolean(busy)}><EyeOff className="h-4 w-4" /> Unpublish</Button>
            : <Button variant="secondary" onClick={() => save(false)} loading={busy === 'save'} disabled={Boolean(busy)}><Save className="h-4 w-4" /> Save draft</Button>}
          {p.published
            ? <Button onClick={() => save(true)} loading={busy === 'publish'} disabled={Boolean(busy) || !dirty}><Save className="h-4 w-4" /> Update</Button>
            : <Button onClick={() => save(true)} loading={busy === 'publish'} disabled={Boolean(busy)}><Send className="h-4 w-4" /> Publish</Button>}
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <Field error={errors.title}>
            <input value={p.title} onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)); }} maxLength={200} autoFocus={isNew}
              placeholder="Article title" aria-label="Title" className="w-full bg-transparent font-display text-3xl font-bold text-white outline-none placeholder:text-slate-600 sm:text-4xl" />
          </Field>
          <Field label="Excerpt" hint={`${p.excerpt.length}/500 · shown on blog cards and in Google if no meta description`}>
            <Textarea rows={2} value={p.excerpt} onChange={(e) => set('excerpt', e.target.value)} maxLength={500} placeholder="One or two sentences that make people want to read." />
          </Field>
          <MarkdownEditor value={p.content} onChange={(v) => set('content', v)} error={errors.content} />
          {errors.content && <p className="text-xs text-rose-400">{errors.content}</p>}
        </div>
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <Field label="URL slug" error={errors.slug} hint={`/blog/${p.slug || '…'}`}>
              <Input value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} />
            </Field>
            <Field label="Tags / categories"><TagInput value={p.tags} onChange={(v) => set('tags', v)} placeholder="Add tag + Enter" suggestions={TAGS} /></Field>
          </Card>
          <Card className="p-5">
            <Field label="Cover image" error={errors.coverImage} hint="Upload, or paste an image URL below. 1600×900 works best.">
              <Uploader value={p.coverImage} onChange={(v) => set('coverImage', v)} label="Upload cover image" aspect="aspect-[16/9]" />
            </Field>
            {!p.coverImage && <Input className="mt-2" placeholder="https://… (cover image URL)" onBlur={(e) => e.target.value && set('coverImage', e.target.value.trim())} aria-label="Cover image URL" />}
          </Card>
          <Card className="space-y-4 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">SEO (optional)</p>
            <Field label="Meta title" hint={`${(p.metaTitle || '').length}/60 · defaults to the article title`}><Input value={p.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} maxLength={160} /></Field>
            <Field label="Meta description" hint={`${(p.metaDescription || '').length}/160 · defaults to the excerpt`}><Textarea rows={3} value={p.metaDescription} onChange={(e) => set('metaDescription', e.target.value)} maxLength={320} /></Field>
            <div className="rounded-xl bg-white p-3">
              <p className="text-[11px] text-[#202124]">codebymamoon.com › blog › {p.slug || '…'}</p>
              <p className="line-clamp-1 text-[15px] text-[#1a0dab]">{metaTitle}</p>
              <p className="line-clamp-2 text-xs text-[#4d5156]">{metaDesc}</p>
            </div>
          </Card>
          <p className="text-center text-xs text-slate-500">Tip: press Ctrl+S to save.</p>
        </div>
      </div>
    </>
  );
}
