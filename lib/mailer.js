import nodemailer from 'nodemailer';
import config, { smtpEnabled } from './config.js';

let transporter = null;
function transport() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
      pool: true,
      maxConnections: 2,
      connectionTimeout: 15000,
    });
  }
  return transporter;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function row(label, value, href) {
  if (!value) return '';
  const v = href ? `<a href="${esc(href)}" style="color:#5b34f5;text-decoration:none">${esc(value)}</a>` : esc(value);
  return `<tr><td style="padding:8px 0;color:#6b7280;font-size:13px;width:140px;vertical-align:top">${esc(label)}</td><td style="padding:8px 0;color:#111827;font-size:14px;font-weight:600">${v}</td></tr>`;
}

export function inquiryEmailHtml(m) {
  const wa = m.phone ? `https://wa.me/${m.phone.replace(/[^\d]/g, '')}` : '';
  return `<!doctype html><html><body style="margin:0;background:#f4f4f8;font-family:Inter,Segoe UI,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(15,18,41,.08)">
    <tr><td style="background:linear-gradient(135deg,#5b34f5,#06b6d4);padding:28px 32px;color:#fff">
      <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.85">New project inquiry · CodeByMamoon</div>
      <div style="font-size:22px;font-weight:800;margin-top:6px">${esc(m.name)} wants to work with you</div>
    </td></tr>
    <tr><td style="padding:24px 32px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row('Name', m.name)}${row('Email', m.email, `mailto:${m.email}`)}${row('Phone / WhatsApp', m.phone, wa)}
        ${row('Service', m.service)}${row('Budget', m.budget)}
      </table>
      <div style="margin-top:16px;padding:16px;border-radius:12px;background:#f6f7fb;color:#1f2937;font-size:14px;line-height:1.6;white-space:pre-wrap">${esc(m.details)}</div>
      <div style="margin-top:22px">
        <a href="mailto:${esc(m.email)}?subject=${encodeURIComponent(`Re: your project inquiry — CodeByMamoon`)}" style="display:inline-block;background:#5b34f5;color:#fff;padding:12px 20px;border-radius:10px;font-weight:700;text-decoration:none;font-size:14px">Reply by email</a>
        ${wa ? `<a href="${esc(wa)}" style="display:inline-block;margin-left:8px;background:#10b981;color:#fff;padding:12px 20px;border-radius:10px;font-weight:700;text-decoration:none;font-size:14px">WhatsApp</a>` : ''}
        <a href="${esc(config.siteUrl)}/admin/messages" style="display:inline-block;margin-left:8px;color:#5b34f5;padding:12px 4px;font-weight:700;text-decoration:none;font-size:14px">Open inbox →</a>
      </div>
    </td></tr>
    <tr><td style="padding:16px 32px;background:#fafafa;color:#9ca3af;font-size:12px">Received ${esc(new Date(m.createdAt || Date.now()).toUTCString())} · saved to your admin inbox</td></tr>
  </table></td></tr></table></body></html>`;
}

function autoReplyHtml(m, profile) {
  const first = esc(String(m.name).split(' ')[0]);
  return `<!doctype html><html><body style="margin:0;background:#f4f4f8;font-family:Inter,Segoe UI,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;padding:32px">
    <tr><td style="color:#111827;font-size:15px;line-height:1.7">
      <div style="font-size:20px;font-weight:800;margin-bottom:12px">Thanks, ${first} — I got your message.</div>
      I have received your inquiry${m.service ? ` about <b>${esc(m.service)}</b>` : ''} and will reply within one business day.<br><br>
      If it is urgent, reply to this email${profile?.whatsapp ? ` or message me on WhatsApp (${esc(profile.whatsapp)})` : ''}.<br><br>
      — ${esc(profile?.name || 'Mamoon')}<br><span style="color:#6b7280">CodeByMamoon · ${esc(config.siteUrl.replace(/^https?:\/\//, ''))}</span>
    </td></tr>
  </table></td></tr></table></body></html>`;
}

// Sends the inquiry alert (and an optional auto-reply). Never throws.
export async function sendInquiryEmails(message, profile) {
  if (!smtpEnabled()) return { sent: false, error: 'SMTP is not configured' };
  const to = config.smtp.to || profile?.email || config.admin.email;
  const from = config.smtp.from || `CodeByMamoon <${config.smtp.user}>`;
  try {
    await transport().sendMail({
      from,
      to,
      replyTo: `${message.name} <${message.email}>`,
      subject: `New inquiry: ${message.service || 'Project'} — ${message.name}${message.budget ? ` (${message.budget})` : ''}`,
      html: inquiryEmailHtml(message),
      text: `New inquiry from ${message.name} <${message.email}>\nPhone: ${message.phone || '-'}\nService: ${message.service || '-'}\nBudget: ${message.budget || '-'}\n\n${message.details}`,
    });
    if (config.smtp.autoReply) {
      await transport().sendMail({
        from,
        to: message.email,
        replyTo: to,
        subject: 'Thanks for your inquiry — CodeByMamoon',
        html: autoReplyHtml(message, profile),
        text: `Hi ${message.name},\n\nThanks for reaching out. I have received your inquiry and will reply within one business day.\n\n— ${profile?.name || 'Mamoon'}`,
      }).catch(() => {});
    }
    return { sent: true, error: '' };
  } catch (err) {
    return { sent: false, error: err.message.slice(0, 300) };
  }
}

export async function verifySmtp() {
  if (!smtpEnabled()) return { ok: false, error: 'SMTP_HOST, SMTP_USER and SMTP_PASS are not set.' };
  try { await transport().verify(); return { ok: true }; } catch (err) { return { ok: false, error: err.message }; }
}
