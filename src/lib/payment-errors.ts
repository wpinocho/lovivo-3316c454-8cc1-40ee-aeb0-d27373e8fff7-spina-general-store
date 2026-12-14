/**
 * Traduce códigos de error de Stripe / PayPal a mensajes accionables en español.
 *
 * Objetivo: recuperación de pagos rechazados (estilo Shopify): decirle al usuario
 * QUÉ pasó, que su carrito sigue guardado y QUÉ puede hacer ahora.
 * Nunca incluye PII ni datos de tarjeta.
 */

export interface PaymentErrorInfo {
  /** Título corto del banner. */
  title: string
  /** Motivo específico y accionable. */
  description: string
  /** Si conviene sugerir métodos alternativos (tarjeta distinta, PayPal, OXXO...). */
  suggestAlternatives: boolean
  /** Código original (para analytics / debug). */
  code?: string
}

/** Métodos alternativos realmente habilitados en la tienda. */
export interface AvailableAlternatives {
  card?: boolean
  paypal?: boolean
  link?: boolean
  oxxo?: boolean
  spei?: boolean
}

const DECLINE_ALTERNATIVES =
  'Tus datos y tu carrito siguen guardados.'

/** Mapa de código → mensaje. Cubre los rechazos más frecuentes. */
const CODE_MAP: Record<string, { title: string; description: string; suggestAlternatives: boolean }> = {
  card_declined: {
    title: 'No pudimos completar tu pago',
    description: 'Tu banco rechazó el cargo.',
    suggestAlternatives: true,
  },
  generic_decline: {
    title: 'No pudimos completar tu pago',
    description: 'Tu banco rechazó el cargo sin darnos un motivo.',
    suggestAlternatives: true,
  },
  insufficient_funds: {
    title: 'No pudimos completar tu pago',
    description: 'La tarjeta no tiene fondos suficientes para este cargo.',
    suggestAlternatives: true,
  },
  lost_card: {
    title: 'No pudimos completar tu pago',
    description: 'Tu banco rechazó esta tarjeta.',
    suggestAlternatives: true,
  },
  stolen_card: {
    title: 'No pudimos completar tu pago',
    description: 'Tu banco rechazó esta tarjeta.',
    suggestAlternatives: true,
  },
  do_not_honor: {
    title: 'No pudimos completar tu pago',
    description: 'Tu banco rechazó el cargo. Suele resolverse llamando a tu banco o usando otra tarjeta.',
    suggestAlternatives: true,
  },
  transaction_not_allowed: {
    title: 'No pudimos completar tu pago',
    description: 'Tu banco no permite este tipo de compra con esa tarjeta.',
    suggestAlternatives: true,
  },
  card_not_supported: {
    title: 'Tarjeta no compatible',
    description: 'Esta tarjeta no admite compras en línea en esta moneda.',
    suggestAlternatives: true,
  },
  currency_not_supported: {
    title: 'Tarjeta no compatible',
    description: 'Esta tarjeta no admite pagos en la moneda de la tienda.',
    suggestAlternatives: true,
  },
  expired_card: {
    title: 'Tarjeta vencida',
    description: 'La fecha de vencimiento ya pasó. Revisa los datos o usa otra tarjeta.',
    suggestAlternatives: true,
  },
  incorrect_cvc: {
    title: 'Código de seguridad incorrecto',
    description: 'Revisa el CVC de 3 dígitos al reverso de tu tarjeta (4 al frente en American Express).',
    suggestAlternatives: false,
  },
  invalid_cvc: {
    title: 'Código de seguridad incorrecto',
    description: 'Revisa el CVC de tu tarjeta e inténtalo de nuevo.',
    suggestAlternatives: false,
  },
  incorrect_number: {
    title: 'Número de tarjeta incorrecto',
    description: 'Revisa que el número esté completo y sin errores.',
    suggestAlternatives: false,
  },
  invalid_number: {
    title: 'Número de tarjeta incorrecto',
    description: 'Revisa que el número esté completo y sin errores.',
    suggestAlternatives: false,
  },
  invalid_expiry_month: {
    title: 'Fecha de vencimiento incorrecta',
    description: 'Revisa el mes de vencimiento de tu tarjeta.',
    suggestAlternatives: false,
  },
  invalid_expiry_year: {
    title: 'Fecha de vencimiento incorrecta',
    description: 'Revisa el año de vencimiento de tu tarjeta.',
    suggestAlternatives: false,
  },
  incorrect_zip: {
    title: 'Código postal incorrecto',
    description: 'El código postal no coincide con el registrado en tu tarjeta.',
    suggestAlternatives: false,
  },
  postal_code_invalid: {
    title: 'Código postal incorrecto',
    description: 'El código postal no coincide con el registrado en tu tarjeta.',
    suggestAlternatives: false,
  },
  authentication_required: {
    title: 'Verificación no completada',
    description: 'Tu banco pidió confirmar la compra y la verificación no se completó. Inténtalo de nuevo y aprueba la notificación de tu banco.',
    suggestAlternatives: true,
  },
  payment_intent_authentication_failure: {
    title: 'Verificación no completada',
    description: 'No se pudo verificar la compra con tu banco. Inténtalo de nuevo y aprueba la notificación.',
    suggestAlternatives: true,
  },
  processing_error: {
    title: 'Problema temporal al procesar',
    description: 'Hubo un problema momentáneo al procesar el pago. Inténtalo de nuevo en unos segundos.',
    suggestAlternatives: true,
  },
  api_connection_error: {
    title: 'Problema de conexión',
    description: 'Se perdió la conexión mientras procesábamos el pago. Revisa tu internet e inténtalo de nuevo.',
    suggestAlternatives: false,
  },
  rate_limit: {
    title: 'Demasiados intentos',
    description: 'Espera unos segundos antes de volver a intentar.',
    suggestAlternatives: false,
  },
}

/** Errores internos del template (no vienen de Stripe). */
const TYPE_MAP: Record<string, { title: string; description: string; suggestAlternatives: boolean }> = {
  stripe_not_ready: {
    title: 'Aún cargando el pago',
    description: 'El formulario de pago todavía se está cargando. Espera un momento e inténtalo de nuevo.',
    suggestAlternatives: false,
  },
  backend: {
    title: 'No pudimos completar tu pago',
    description: 'Ocurrió un problema al procesar tu pago.',
    suggestAlternatives: true,
  },
  unexpected_status: {
    title: 'No pudimos confirmar tu pago',
    description: 'No recibimos una confirmación de tu banco.',
    suggestAlternatives: true,
  },
  paypal_create: {
    title: 'No pudimos abrir PayPal',
    description: 'No fue posible iniciar el pago con PayPal.',
    suggestAlternatives: true,
  },
  paypal_capture: {
    title: 'No pudimos completar tu pago con PayPal',
    description: 'PayPal no confirmó el cobro.',
    suggestAlternatives: true,
  },
  paypal_sdk: {
    title: 'No pudimos completar tu pago con PayPal',
    description: 'Ocurrió un problema con PayPal.',
    suggestAlternatives: true,
  },
}

/** Frase con los métodos alternativos realmente disponibles en la tienda. */
export function buildAlternativesHint(available: AvailableAlternatives = {}): string {
  const options: string[] = []
  if (available.card !== false) options.push('otra tarjeta')
  if (available.paypal) options.push('PayPal')
  if (available.link) options.push('Link')
  if (available.oxxo) options.push('OXXO')
  if (available.spei) options.push('transferencia SPEI')

  if (options.length === 0) return DECLINE_ALTERNATIVES
  const last = options.pop() as string
  const list = options.length > 0 ? `${options.join(', ')} o ${last}` : last
  return `${DECLINE_ALTERNATIVES} Puedes intentar con ${list}.`
}

/** ¿El mensaje crudo de Stripe es presentable al usuario final? */
function isReadable(message?: string | null): boolean {
  if (!message) return false
  const m = message.trim()
  if (m.length < 8 || m.length > 220) return false
  // Descarta trazas técnicas / JSON / IDs internos
  if (/[{}]|https?:\/\/|stripe_not_connected|Error:|undefined|null/i.test(m)) return false
  return true
}

/**
 * Devuelve el mensaje humanizado para un fallo de pago.
 * @param code   código de Stripe (`result.error.code` / `decline_code`)
 * @param message mensaje crudo (fallback si no hay código conocido)
 * @param type   tipo interno del template (`backend`, `paypal_create`, ...)
 */
export function describePaymentError(
  code?: string | null,
  message?: string | null,
  type?: string | null
): PaymentErrorInfo {
  const normalizedCode = (code || '').trim().toLowerCase()

  const byCode = normalizedCode ? CODE_MAP[normalizedCode] : undefined
  if (byCode) return { ...byCode, code: normalizedCode }

  const byType = type ? TYPE_MAP[type] : undefined
  if (byType) return { ...byType, code: normalizedCode || type || undefined }

  if (isReadable(message)) {
    return {
      title: 'No pudimos completar tu pago',
      description: (message as string).trim(),
      suggestAlternatives: true,
      code: normalizedCode || undefined,
    }
  }

  return {
    title: 'No pudimos completar tu pago',
    description: 'Ocurrió un problema al procesar el pago.',
    suggestAlternatives: true,
    code: normalizedCode || undefined,
  }
}
