'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Pencil, Trash2, Star, FolderKanban, ExternalLink, X } from 'lucide-react';
import { api, invalidate, setCached, useResource } from '@/lib/admin-client';
import { PROJECT_CATEGORIES, categoryLabel, slugify } from '@/lib/constants';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Field, Input, Modal, PageHeader, Select, Skeleton, TagInput, Textarea, Toggle, Uploader, useToast } from '@/components/admin/ui';
import SortableList from '@/components/admin/SortableList';

const URL_KEY = '/api/admin/projects';
const EMPTY = { title: '', slug: '', category: 'fullstack', summary: '', description: '', challenge: '', solution: '', results: [], client: '', year: String(new Date().getFullYear()), coverImage: '', gallery: [], techStack: [], liveUrl: '', repoUrl: '', featured: false, published: true };
const TECH = ['Next.js', 'React', 'Node.js', 'Tailwind CSS', 'MongoDB', 'MySQL', 'SQL Server', 'SAP Business One', 'HANA', 'Crystal Reports', 'n8n', 'OpenAI', 'Stripe', 'Service Layer'];

export default function Page() {
  return <Suspense><ProjectsPage /></Suspense>;
}

function ProjectsPage() {
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const { data } = useResource(URL_KEY);
  const items = data?.items;
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);

  useEffect(() => { if (params.get('new') === '1') { setEdit({ ...EMPTY }); router.replace('/admin/projects'); } }, [params, router]);

  const update = (fn) => setCached(URL_KEY, (d) => ({ ...d, items: fn(d.items) }));
  const quick = async (p, patch) => {
    update((l) => l.map((x) => (x._id === p._id ? { ...x, ...patch } : x)));
    try { await api(`${URL_KEY}/${p._id}`, { method: 'PATCH', body: patch }); } catch (e) { toast.error(e.message); invalidate(URL_KEY); }
  };
  const reorder = async (next) => {
    update(() => next);
    try { await api(`${URL_KEY}/reorder`, { method: 'POST', body: { ids: next.map((x) => x._id) } }); } catch (e) { toast.error(e.message); invalidate(URL_KEY); }
  };
  const remove = async () => {
    await api(`${URL_KEY}/${del._id}`, { method: 'DELETE' });
    update((l) => l.filter((x) => x._id !== del._id));
    invalidate('/api/admin/stats');
    toast.success('Project deleted.');
    setDel(null);
  };

  return (
    <>
      <PageHeader title="Projects" description="Drag to reorder. Featured projects are shown first on the website."
        actions={<Button onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4" /> Add project</Button>} />
      <Card>
        {!items ? <div className="space-y-2 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div> : items.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No projects yet" text="Add your first case study with a cover image, tech stack and links." action={<Button onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4" /> Add project</Button>} />
        ) : (
          <SortableList items={items} onReorder={reorder} render={(p) => (
            <>
              <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-ink-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.coverImage && <img src={p.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" />}
              </div>
              <button type="button" onClick={() => setEdit(p)} className="min-w-0 flex-1 text-left">
                <p className="truncate font-semibold text-white">{p.title}</p>
                <p className="truncate text-xs text-slate-500">{categoryLabel(p.category)} · /projects/{p.slug}</p>
              </button>
              <div className="hidden items-center gap-1.5 md:flex">{!p.published && <Badge color="amber">Hidden</Badge>}{p.featured && <Badge color="violet"><Star className="h-3 w-3" /> Featured</Badge>}</div>
              <label className="hidden items-center gap-2 text-xs text-slate-400 sm:flex" title="Featured"><Star className="h-3.5 w-3.5" /><Toggle checked={p.featured} onChange={(v) => quick(p, { featured: v })} label="Featured" /></label>
              <label className="hidden items-center gap-2 text-xs text-slate-400 sm:flex" title="Visible on website">Live<Toggle checked={p.published} onChange={(v) => quick(p, { published: v })} label="Published" /></label>
              <a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="View on site"><ExternalLink className="h-4 w-4" /></a>
              <button type="button" onClick={() => setEdit(p)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => setDel(p)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-rose-400" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </>
          )} />
        )}
      </Card>
      {edit && <ProjectEditor initial={edit} onClose={() => setEdit(null)} onSaved={(item, isNew) => {
        update((l) => (isNew ? [...l, item] : l.map((x) => (x._id === item._id ? item : x))));
        invalidate('/api/admin/stats');
        setEdit(null);
      }} />}
      <ConfirmDialog open={Boolean(del)} title="Delete project?" text={`“${del?.title}” will be removed from the website. This cannot be undone.`} onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}

function ProjectEditor({ initial, onClose, onSaved }) {
  const toast = useToast();
  const [p, setP] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial._id));
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const isNew = !initial._id;

  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api(isNew ? URL_KEY : `${URL_KEY}/${p._id}`, { method: isNew ? 'POST' : 'PUT', body: p });
      toast.success(isNew ? 'Project added to the website.' : 'Project updated.');
      onSaved(r.item, isNew);
    } catch (e) { setErrors(e.details || {}); toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} wide title={isNew ? 'Add project' : `Edit: ${initial.title}`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} loading={busy}>{isNew ? 'Create project' : 'Save changes'}</Button></>}>
      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <Field label="Title" error={errors.title}><Input value={p.title} onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)); }} maxLength={140} autoFocus /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Slug (URL)" error={errors.slug} hint={`/projects/${p.slug || '…'}`}><Input value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} /></Field>
            <Field label="Category" error={errors.category}><Select value={p.category} onChange={(e) => set('category', e.target.value)}>{PROJECT_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</Select></Field>
            <Field label="Client (optional)"><Input value={p.client} onChange={(e) => set('client', e.target.value)} /></Field>
            <Field label="Year"><Input value={p.year} onChange={(e) => set('year', e.target.value)} maxLength={10} /></Field>
          </div>
          <Field label="Short summary" hint={`${p.summary.length}/400 · shown on the project card`}><Textarea rows={2} value={p.summary} onChange={(e) => set('summary', e.target.value)} maxLength={400} /></Field>
          <Field label="Full description"><Textarea rows={5} value={p.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Challenge"><Textarea rows={4} value={p.challenge} onChange={(e) => set('challenge', e.target.value)} /></Field>
            <Field label="Solution"><Textarea rows={4} value={p.solution} onChange={(e) => set('solution', e.target.value)} /></Field>
          </div>
          <Field label="Results / outcomes" hint="Press Enter after each result."><TagInput value={p.results} onChange={(v) => set('results', v)} placeholder="e.g. 70% less manual work" /></Field>
          <Field label="Tech stack"><TagInput value={p.techStack} onChange={(v) => set('techStack', v)} placeholder="Type and press Enter" suggestions={TECH} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Live demo URL" error={errors.liveUrl}><Input value={p.liveUrl} onChange={(e) => set('liveUrl', e.target.value)} placeholder="https://" /></Field>
            <Field label="Repository / case study URL" error={errors.repoUrl}><Input value={p.repoUrl} onChange={(e) => set('repoUrl', e.target.value)} placeholder="https://" /></Field>
          </div>
        </div>
        <div className="space-y-5">
          <Field label="Cover image" error={errors.coverImage}><Uploader value={p.coverImage} onChange={(v) => set('coverImage', v)} label="Upload cover" /></Field>
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Gallery ({p.gallery.length}/12)</span>
            <div className="grid grid-cols-2 gap-2">
              {p.gallery.map((g) => (
                <div key={g} className="group relative aspect-[16/10] overflow-hidden rounded-xl bg-ink-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => set('gallery', p.gallery.filter((x) => x !== g))} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white opacity-0 transition group-hover:opacity-100" aria-label="Remove image"><X className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
            {p.gallery.length < 12 && <Uploader className="mt-2" value="" onChange={(v) => v && set('gallery', [...p.gallery, v])} label="Add screenshot" aspect="aspect-[16/7]" />}
          </div>
          <div className="space-y-3 rounded-xl border border-white/[0.07] p-4">
            <label className="flex items-center justify-between text-sm text-slate-200">Featured<Toggle checked={p.featured} onChange={(v) => set('featured', v)} label="Featured" /></label>
            <label className="flex items-center justify-between text-sm text-slate-200">Visible on website<Toggle checked={p.published} onChange={(v) => set('published', v)} label="Published" /></label>
          </div>
        </div>
      </div>
    </Modal>
  );
}
