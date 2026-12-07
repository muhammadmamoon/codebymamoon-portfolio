'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { api, setCached, useResource, useUnsaved } from '@/lib/admin-client';
import { Button, Card, Field, Input, PageHeader, Skeleton, TagInput, Textarea, Uploader, useToast } from '@/components/admin/ui';

const SOCIAL_FIELDS = [['github', 'GitHub URL'], ['linkedin', 'LinkedIn URL'], ['whatsapp', 'WhatsApp link (https://wa.me/…)'], ['twitter', 'X / Twitter URL'], ['upwork', 'Upwork URL']];

export default function ProfilePage() {
  const toast = useToast();
  const { data } = useResource('/api/admin/profile');
  const [p, setP] = useState(null);
  const [saved, setSaved] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data?.profile && !p) { setP(data.profile); setSaved(JSON.stringify(data.profile)); } }, [data, p]);
  const dirty = p && saved !== JSON.stringify(p);
  useUnsaved(dirty);

  if (!p) return <><PageHeader title="Profile & Hero" /><div className="grid gap-6 lg:grid-cols-[320px_1fr]"><Skeleton className="h-80" /><Skeleton className="h-[600px]" /></div></>;
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const setSocial = (k, v) => setP((x) => ({ ...x, socials: { ...x.socials, [k]: v } }));

  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api('/api/admin/profile', { method: 'PUT', body: p });
      setP(r.profile);
      setSaved(JSON.stringify(r.profile));
      setCached('/api/admin/profile', { profile: r.profile });
      toast.success('Profile saved — the website is updated.');
    } catch (e) {
      setErrors(e.details || {});
      toast.error(e.message);
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Profile & Hero" description="Your photo, headline, bio, contact details and social links."
        actions={<Button onClick={save} loading={busy} disabled={!dirty}><Save className="h-4 w-4" /> {dirty ? 'Save changes' : 'Saved'}</Button>} />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-white">Profile picture</h2>
            <Uploader kind="avatar" value={p.avatarUrl} onChange={(v) => set('avatarUrl', v)} label="Upload profile photo" aspect="aspect-square" />
            <p className="mt-2 text-xs text-slate-500">Square photo, at least 800×800. It is resized and converted to WebP automatically.</p>
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-white">Resume / CV</h2>
            <Uploader kind="document" value={p.resumeUrl} onChange={(v) => set('resumeUrl', v)} label="Upload CV (PDF)" />
            <p className="mt-2 text-xs text-slate-500">Or paste a link (e.g. Google Drive) in the field after uploading.</p>
            {!p.resumeUrl && <Input className="mt-2" placeholder="https://… (optional link instead of upload)" onBlur={(e) => e.target.value && set('resumeUrl', e.target.value)} />}
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-white">Hero section</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name"><Input value={p.name} onChange={(e) => set('name', e.target.value)} maxLength={80} /></Field>
              <Field label="Availability badge" hint="Shown above the headline. Leave empty to hide."><Input value={p.availability} onChange={(e) => set('availability', e.target.value)} maxLength={80} /></Field>
            </div>
            <Field label="Headline" hint={`${p.headline.length}/200`}><Textarea rows={2} value={p.headline} onChange={(e) => set('headline', e.target.value)} maxLength={200} /></Field>
            <Field label="Tagline"><Textarea rows={3} value={p.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={400} /></Field>
            <Field label="Animated role titles" hint="Press Enter after each role. They are typed one after another in the hero."><TagInput value={p.roles} onChange={(v) => set('roles', v)} placeholder="e.g. Full-Stack Developer" /></Field>
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Quick stats</span>
              <div className="space-y-2">
                {p.stats.map((s, i) => (
                  <div key={i} className="grid grid-cols-[1fr_90px_70px_auto] gap-2">
                    <Input value={s.label} placeholder="Label" onChange={(e) => set('stats', p.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} aria-label="Stat label" />
                    <Input type="number" min={0} value={s.value} onChange={(e) => set('stats', p.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} aria-label="Stat value" />
                    <Input value={s.suffix} maxLength={4} placeholder="+ or %" onChange={(e) => set('stats', p.stats.map((x, j) => (j === i ? { ...x, suffix: e.target.value } : x)))} aria-label="Stat suffix" />
                    <button type="button" onClick={() => set('stats', p.stats.filter((_, j) => j !== i))} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-rose-400" aria-label="Remove stat"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
                {p.stats.length < 6 && <Button size="sm" variant="secondary" onClick={() => set('stats', [...p.stats, { label: '', value: 0, suffix: '+' }])}><Plus className="h-3.5 w-3.5" /> Add stat</Button>}
              </div>
            </div>
          </Card>
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-white">About me</h2>
            <Field label="Bio / story" hint="Separate paragraphs with an empty line."><Textarea rows={9} value={p.bio} onChange={(e) => set('bio', e.target.value)} maxLength={5000} /></Field>
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Tech stack badges</span>
              <div className="space-y-2">
                {p.techStack.map((t, i) => (
                  <div key={i} className="grid grid-cols-[1fr_160px_auto] gap-2">
                    <Input value={t.name} placeholder="Technology" onChange={(e) => set('techStack', p.techStack.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} aria-label="Technology" />
                    <Input value={t.group} placeholder="Group" list="tech-groups" onChange={(e) => set('techStack', p.techStack.map((x, j) => (j === i ? { ...x, group: e.target.value } : x)))} aria-label="Group" />
                    <button type="button" onClick={() => set('techStack', p.techStack.filter((_, j) => j !== i))} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-rose-400" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
                <datalist id="tech-groups">{['Web', 'Data', 'ERP & BI', 'Automation', 'Cloud & DevOps'].map((g) => <option key={g} value={g} />)}</datalist>
                <Button size="sm" variant="secondary" onClick={() => set('techStack', [...p.techStack, { name: '', group: 'Web' }])}><Plus className="h-3.5 w-3.5" /> Add technology</Button>
              </div>
            </div>
          </Card>
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-white">Contact & social links</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact email" error={errors.email}><Input type="email" value={p.email} onChange={(e) => set('email', e.target.value)} /></Field>
              <Field label="Phone"><Input value={p.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+92 …" /></Field>
              <Field label="WhatsApp number" hint="Used for the WhatsApp button (digits with country code)."><Input value={p.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="+92 3xx xxxxxxx" /></Field>
              <Field label="Location"><Input value={p.location} onChange={(e) => set('location', e.target.value)} /></Field>
              {SOCIAL_FIELDS.map(([k, label]) => (
                <Field key={k} label={label} error={errors[k]}><Input value={p.socials?.[k] || ''} onChange={(e) => setSocial(k, e.target.value)} placeholder="https://" /></Field>
              ))}
            </div>
          </Card>
          <div className="flex justify-end"><Button onClick={save} loading={busy} disabled={!dirty} size="lg"><Save className="h-4 w-4" /> Save changes</Button></div>
        </div>
      </div>
    </>
  );
}
