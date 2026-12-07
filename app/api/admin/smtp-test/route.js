import { adminRoute, json, rateLimit } from '@/lib/http';
import { verifySmtp, sendInquiryEmails } from '@/lib/mailer';
import { getProfile } from '@/lib/data';

// Verifies the SMTP login and sends a sample inquiry email to your inbox.
export const POST = adminRoute(async (req, { admin }) => {
  rateLimit(`smtp:${admin._id}`, 5, 60_000);
  const v = await verifySmtp();
  if (!v.ok) return json(v);
  const r = await sendInquiryEmails({ name: 'Test Visitor', email: admin.email, phone: '', service: 'SMTP test', budget: '', details: 'This is a test inquiry sent from your admin panel to confirm that contact form emails are delivered.', createdAt: new Date() }, await getProfile());
  return json({ ok: r.sent, error: r.error });
});
