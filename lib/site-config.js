// Central, browser-safe site configuration. Change values in .env (NEXT_PUBLIC_*)
// or edit the defaults here. NEXT_PUBLIC_* values are baked in at build time.
export const CALENDLY_URL = (process.env.NEXT_PUBLIC_CALENDLY_URL || '').trim();

export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '923152831169').replace(/[^\d]/g, '');
export const WHATSAPP_MESSAGE = process.env.NEXT_PUBLIC_WHATSAPP_MESSAGE || 'Hi Mamoon, I visited your portfolio and would like to discuss a project.';
export const whatsappLink = (text = WHATSAPP_MESSAGE) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
export const WHATSAPP_DISPLAY = `+${WHATSAPP_NUMBER.replace(/^(\d{2})(\d{3})(\d+)$/, '$1 $2 $3')}`;
