'use client';

import { useState } from 'react';
import { KeyRound, Mail, HardDrive, CircleCheck, CircleAlert } from 'lucide-react';
import { api, useResource } from '@/lib/admin-client';
import { Badge, Button, Card, Field, Input, PageHeader, useToast } from '@/components/admin/ui';

export default function AccountPage() {
  const toast = useToast();
  const { data } = useResource('/api/admin/me');
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [smtp, setSmtp] = useState(null);
  const [testing, setTesting] = useState(false);

  const change = async (e) => {
    e.preventDefault();
    setErrors({});
    if (pw.next !== pw.confirm) { setErrors({ confirm: 'Passwords do not match' }); return; }
    setBusy(true);
    try {
      await api('/api/admin/password', { method: 'POST', body: pw });
      setPw({ current: '', next: '', confirm: '' });
      toast.success('Password changed. Other sessions were signed out.');
    } catch (err) { setErrors(err.details || {}); toast.error(err.message); } finally { setBusy(false); }
  };
  const testSmtp = async () => {
    setTesting(true);
    setSmtp(null);
    try { setSmtp(await api('/api/admin/smtp-test', { method: 'POST' })); } catch (err) { setSmtp({ ok: false, error: err.message }); } finally { setTesting(false); }
  };

  return (
    <>
      <PageHeader title="Account & Email" description="Your admin password, email delivery and file storage." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-white"><KeyRound className="h-4 w-4" /> Change password</h2>
          <form onSubmit={change} className="space-y-4">
            <Field label="Current password" error={errors.current}><Input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></Field>
            <Field label="New password" error={errors.next} hint="At least 10 characters with letters and numbers."><Input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></Field>
            <Field label="Confirm new password" error={errors.confirm}><Input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></Field>
            <Button type="submit" loading={busy}>Update password</Button>
          </form>
        </Card>
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-white"><Mail className="h-4 w-4" /> Contact form emails</h2>
            <p className="text-sm text-slate-400">Status: {data ? (data.smtp ? <Badge color="green">SMTP configured</Badge> : <Badge color="amber">Not configured</Badge>) : '…'}</p>
            <p className="mt-2 text-xs text-slate-500">Set SMTP_HOST, SMTP_USER, SMTP_PASS and CONTACT_TO_EMAIL in the environment. Messages are always saved to the inbox, even if email fails.</p>
            <Button className="mt-4" variant="secondary" onClick={testSmtp} loading={testing} disabled={!data?.smtp}>Send test email</Button>
            {smtp && (
              <p className={`mt-3 flex items-start gap-2 text-sm ${smtp.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                {smtp.ok ? <CircleCheck className="mt-0.5 h-4 w-4" /> : <CircleAlert className="mt-0.5 h-4 w-4" />}
                {smtp.ok ? 'Test email sent — check your inbox.' : smtp.error}
              </p>
            )}
          </Card>
          <Card className="p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-white"><HardDrive className="h-4 w-4" /> Image storage</h2>
            <p className="text-sm text-slate-400">Mode: {data ? <Badge color={data.storage === 'cloudinary' ? 'violet' : 'slate'}>{data.storage === 'cloudinary' ? 'Cloudinary CDN' : 'Local server disk'}</Badge> : '…'}</p>
            <p className="mt-2 text-xs text-slate-500">All uploads are resized and converted to WebP. Set the CLOUDINARY_* variables to serve images from Cloudinary’s CDN (recommended on Vercel).</p>
          </Card>
        </div>
      </div>
    </>
  );
}
