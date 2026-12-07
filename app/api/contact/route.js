import { after } from 'next/server';
import { connectDB, prisma } from '@/lib/db';
import { ApiError, clientIp, errorResponse, json, rateLimit, readJson } from '@/lib/http';
import { str, email } from '@/lib/validate';
import { sendInquiryEmails } from '@/lib/mailer';
import { getProfile } from '@/lib/data';

// Contact form: validate → save as "unread" → reply to the visitor immediately →
// send the email alert in the background (after the response), so the form feels instant.
export async function POST(req) {
  try {
    rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000);
    const b = await readJson(req);
    // Honeypot + minimum fill time: bots fill hidden fields or submit instantly.
    if (b.website || (b.startedAt && Date.now() - Number(b.startedAt) < 2500)) return json({ ok: true });
    const data = {
      name: str(b.name, 120),
      email: str(b.email, 160).toLowerCase(),
      phone: str(b.phone, 40),
      service: str(b.service, 120),
      budget: str(b.budget, 60),
      details: str(b.details, 5000),
    };
    const errors = {};
    try { email(data.email, 'email', true); } catch { errors.email = 'Please enter a valid email address.'; }
    if (data.name.length < 2) errors.name = 'Please enter your name.';
    if (data.details.length < 20) errors.details = 'Please describe your project (at least 20 characters).';
    if (data.phone && !/^[+\d][\d\s\-()]{6,}$/.test(data.phone)) errors.phone = 'Enter a valid phone / WhatsApp number.';
    if (Object.keys(errors).length) throw new ApiError(400, 'Please check the highlighted fields.', errors);

    await connectDB();
    const msg = await prisma.message.create({ data: { ...data, ip: clientIp(req).slice(0, 64), userAgent: str(req.headers.get('user-agent'), 300) } });
    after(async () => {
      const result = await sendInquiryEmails(msg, await getProfile());
      await prisma.message.update({ where: { id: msg.id }, data: { emailSent: result.sent, emailError: (result.error || '').slice(0, 300) } });
      if (!result.sent) console.warn('[contact] email not sent:', result.error);
    });
    return json({ ok: true, id: String(msg.id) }, 201);
  } catch (err) {
    return errorResponse(err);
  }
}
