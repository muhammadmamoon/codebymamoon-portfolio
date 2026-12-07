'use client';

import { useEffect, useState } from 'react';
import { Save, Globe } from 'lucide-react';
import { api, setCached, useResource, useUnsaved } from '@/lib/admin-client';
import { Button, Card, Field, Input, PageHeader, Skeleton, TagInput, Textarea, Uploader, useToast } from '@/components/admin/ui';

export default function SeoPage() {
  const toast = useToast();
  const { data } = useResource('/api/admin/settings');
  const [s, setS] = useState(null);
  const [saved, setSaved] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data?.settings && !s) { setS(data.settings); setSaved(JSON.stringify(data.settings)); } }, [data, s]);
  const dirty = s && saved !== JSON.stringify(s);
  useUnsaved(dirty);
  if (!s) return <><PageHeader title="SEO & Settings" /><Skeleton className="h-[600px]" /></>;
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));

  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api('/api/admin/settings', { method: 'PUT', body: s });
      setS(r.settings);
      setSaved(JSON.stringify(r.settings));
      setCached('/api/admin/settings', { settings: r.settings });
      toast.success('SEO settings saved — meta tags updated on the site.');
    } catch (e) { setErrors(e.details || {}); toast.error(e.message); } finally { setBusy(false); }
  };

  const title = s.metaTitle || 'CodeByMamoon';
  return (
    <>
      <PageHeader title="SEO & Settings" description="Search and social previews for codebymamoon.com."
        actions={<Button onClick={save} loading={busy} disabled={!dirty}><Save className="h-4 w-4" /> {dirty ? 'Save changes' : 'Saved'}</Button>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-white">Search engine metadata</h2>
            <Field label="Site name"><Input value={s.siteName} onChange={(e) => set('siteName', e.target.value)} maxLength={60} /></Field>
            <Field label="Meta title" hint={`${s.metaTitle.length}/60 recommended (max 120)`}><Input value={s.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} maxLength={120} /></Field>
            <Field label="Meta description" hint={`${s.metaDescription.length}/160 recommended`}><Textarea rows={3} value={s.metaDescription} onChange={(e) => set('metaDescription', e.target.value)} maxLength={320} /></Field>
            <Field label="Keywords"><TagInput value={s.keywords} onChange={(v) => set('keywords', v)} placeholder="Add keyword and press Enter" /></Field>
            <Field label="Areas served (structured data)"><TagInput value={s.areaServed} onChange={(v) => set('areaServed', v)} placeholder="e.g. United Arab Emirates" /></Field>
          </Card>
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-white">Verification & analytics</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Google Search Console" hint="Paste the meta tag or just its content value."><Input value={s.googleVerification} onChange={(e) => set('googleVerification', e.target.value)} /></Field>
              <Field label="Bing Webmaster" hint="Optional (msvalidate.01)."><Input value={s.bingVerification} onChange={(e) => set('bingVerification', e.target.value)} /></Field>
              <Field label="Google Analytics 4 ID" error={errors.gaMeasurementId} hint="G-XXXXXXXXXX · loaded after the page is interactive (no speed impact)."><Input value={s.gaMeasurementId} onChange={(e) => set('gaMeasurementId', e.target.value)} /></Field>
              <Field label="X / Twitter handle"><Input value={s.twitterHandle} onChange={(e) => set('twitterHandle', e.target.value)} placeholder="@codebymamoon" /></Field>
              <Field label="Price range (structured data)"><Input value={s.priceRange} onChange={(e) => set('priceRange', e.target.value)} maxLength={10} /></Field>
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-white">OpenGraph image</h2>
            <Uploader value={s.ogImage} onChange={(v) => set('ogImage', v)} label="Upload 1200×630 image" aspect="aspect-[1200/630]" />
            <p className="mt-2 text-xs text-slate-500">Leave empty to use the auto-generated preview image.</p>
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-white"><Globe className="h-4 w-4" /> Google preview</h2>
            <div className="rounded-xl bg-white p-4 text-left">
              <p className="text-xs text-[#202124]">codebymamoon.com</p>
              <p className="mt-1 line-clamp-1 text-lg text-[#1a0dab]">{title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{s.metaDescription || 'Add a meta description.'}</p>
            </div>
            <p className="mt-3 text-xs text-slate-500">Sitemap: <a className="text-brand-300 hover:underline" href="/sitemap.xml" target="_blank" rel="noreferrer">/sitemap.xml</a> · Robots: <a className="text-brand-300 hover:underline" href="/robots.txt" target="_blank" rel="noreferrer">/robots.txt</a></p>
          </Card>
        </div>
      </div>
    </>
  );
}
