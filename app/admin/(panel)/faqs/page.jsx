'use client';

import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, CircleHelp, Bot } from 'lucide-react';
import { api, invalidate, setCached, useResource } from '@/lib/admin-client';
import { matchFaq } from '@/lib/faq-match';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Field, Input, Modal, PageHeader, Skeleton, TagInput, Textarea, Toggle, useToast } from '@/components/admin/ui';
import SortableList from '@/components/admin/SortableList';

const KEY = '/api/admin/faqs';
const EMPTY = { question: '', answer: '', keywords: [], isActive: true };

export default function FaqsPage() {
  const toast = useToast();
  const { data } = useResource(KEY);
  const items = data?.items;
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [test, setTest] = useState('');
  const update = (fn) => setCached(KEY, (d) => ({ ...d, items: fn(d.items) }));
  const result = useMemo(() => (test.trim() && items ? matchFaq(test, items.filter((f) => f.isActive)) : null), [test, items]);

  const reorder = async (next) => {
    update(() => next);
    try { await api(`${KEY}/reorder`, { method: 'POST', body: { ids: next.map((x) => x._id) } }); } catch (e) { toast.error(e.message); invalidate(KEY); }
  };
  const quick = async (f, isActive) => {
    update((l) => l.map((x) => (x._id === f._id ? { ...x, isActive } : x)));
    try { await api(`${KEY}/${f._id}`, { method: 'PATCH', body: { isActive } }); } catch (e) { toast.error(e.message); invalidate(KEY); }
  };
  const remove = async () => {
    await api(`${KEY}/${del._id}`, { method: 'DELETE' });
    update((l) => l.filter((x) => x._id !== del._id));
    toast.success('FAQ deleted.');
    setDel(null);
  };

  return (
    <>
      <PageHeader title="FAQs & Chat bot" description="These answers power the FAQ section and the chat widget. The first 6 active FAQs appear as quick buttons in the chat."
        actions={<Button onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4" /> Add FAQ</Button>} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          {!items ? <div className="space-y-2 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div> : items.length === 0 ? (
            <EmptyState icon={CircleHelp} title="No FAQs yet" text="Add the questions clients ask most — pricing, timelines, services." action={<Button onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4" /> Add FAQ</Button>} />
          ) : (
            <SortableList items={items} onReorder={reorder} render={(f, i) => (
              <>
                <button type="button" onClick={() => setEdit(f)} className="min-w-0 flex-1 text-left">
                  <p className="truncate font-semibold text-white">{f.question}</p>
                  <p className="truncate text-xs text-slate-500">{f.answer.replace(/\n/g, ' ')}</p>
                </button>
                {i < 6 && f.isActive && <Badge color="violet" className="hidden sm:inline-flex">Chat button</Badge>}
                {!f.isActive && <Badge color="amber">Hidden</Badge>}
                <Toggle checked={f.isActive} onChange={(v) => quick(f, v)} label="Active" />
                <button type="button" onClick={() => setEdit(f)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => setDel(f)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-rose-400" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </>
            )} />
          )}
        </Card>
        <Card className="h-fit p-5">
          <h2 className="mb-1 flex items-center gap-2 font-semibold text-white"><Bot className="h-4 w-4 text-brand-300" /> Test the chat bot</h2>
          <p className="mb-3 text-xs text-slate-500">Type what a visitor might ask to see which answer they get.</p>
          <Input value={test} onChange={(e) => setTest(e.target.value)} placeholder="e.g. how much for a website?" />
          {result && (
            <div className="mt-3 rounded-xl bg-ink-950/60 p-3 text-sm">
              {result.best ? (
                <><p className="text-xs font-semibold text-emerald-300">Matched:</p><p className="font-semibold text-white">{result.best.question}</p><p className="mt-1 line-clamp-4 whitespace-pre-line text-xs text-slate-400">{result.best.answer}</p></>
              ) : (
                <><p className="text-xs font-semibold text-amber-300">No match → fallback</p><p className="mt-1 text-xs text-slate-400">The visitor is offered WhatsApp, Calendly and the contact form. Add keywords to an FAQ to catch this question.</p></>
              )}
            </div>
          )}
        </Card>
      </div>
      {edit && <FaqEditor initial={edit} onClose={() => setEdit(null)} onSaved={(item, isNew) => { update((l) => (isNew ? [...l, item] : l.map((x) => (x._id === item._id ? item : x)))); setEdit(null); }} />}
      <ConfirmDialog open={Boolean(del)} title="Delete FAQ?" text={`“${del?.question}” will be removed from the website and the chat bot.`} onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}

function FaqEditor({ initial, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ ...initial, keywords: initial.keywords || [] });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const isNew = !initial._id;
  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api(isNew ? KEY : `${KEY}/${f._id}`, { method: isNew ? 'POST' : 'PUT', body: f });
      toast.success(isNew ? 'FAQ added.' : 'FAQ updated.');
      onSaved(r.item, isNew);
    } catch (e) { setErrors(e.details || {}); toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open onClose={onClose} title={isNew ? 'Add FAQ' : 'Edit FAQ'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} loading={busy}>{isNew ? 'Add FAQ' : 'Save'}</Button></>}>
      <div className="space-y-4">
        <Field label="Question" error={errors.question}><Input value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} maxLength={255} autoFocus /></Field>
        <Field label="Answer" error={errors.answer} hint="Line breaks are kept. Start lines with • for bullet points."><Textarea rows={7} value={f.answer} onChange={(e) => setF({ ...f, answer: e.target.value })} maxLength={4000} /></Field>
        <Field label="Chat keywords" hint="Words or phrases visitors might type (English or Roman Urdu), e.g. price, cost, kitna."><TagInput value={f.keywords} onChange={(v) => setF({ ...f, keywords: v })} placeholder="Add keyword + Enter" /></Field>
        <label className="flex items-center justify-between rounded-xl border border-white/[0.07] p-3 text-sm text-slate-200">Show on website & chat<Toggle checked={f.isActive} onChange={(v) => setF({ ...f, isActive: v })} label="Active" /></label>
      </div>
    </Modal>
  );
}
