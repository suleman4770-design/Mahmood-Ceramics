// Replace these values with the real business details before launch.
export const BRAND_NAME = 'Mahmood Ceramics';
export const WHATSAPP_NUMBER = ''; // International format, digits only, e.g. 92XXXXXXXXXX.
export const CURRENCY = 'PKR';
export const CURRENCY_LOCALE = 'en-PK';

export function openWhatsApp(message, configuredNumber = WHATSAPP_NUMBER) {
  const number = String(configuredNumber || '').replace(/\D/g, '');
  if (!number) {
    window.alert('Set the business WhatsApp number in Admin → Website settings before using this feature.');
    return;
  }
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
}
