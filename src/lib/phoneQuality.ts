/**
 * Detecta teléfonos vacíos o falsos (ej. los que llegan de PayPal / Google Pay
 * sin celular real). Se usa en la página de gracias para pedir el celular.
 */
export function normalizePhoneDigits(phone?: string | null): string {
  let digits = String(phone ?? '').replace(/\D/g, '')
  // Quitar prefijo de país de México (52, y el antiguo 521 para celulares)
  if (digits.length > 10 && digits.startsWith('52')) digits = digits.slice(2)
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1)
  return digits
}

export function isFakeOrMissingPhone(phone?: string | null): boolean {
  const digits = normalizePhoneDigits(phone)
  if (!digits) return true
  if (digits.length < 10) return true
  if (/^(\d)\1+$/.test(digits)) return true
  if (digits === '1234567890' || digits.endsWith('1234567890')) return true
  return false
}
