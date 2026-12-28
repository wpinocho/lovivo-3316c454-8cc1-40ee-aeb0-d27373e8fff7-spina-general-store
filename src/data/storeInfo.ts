/**
 * EDITABLE - Datos fijos de la tienda Spina.
 *
 * Un solo lugar para nombre legal, contacto y promesas de confianza.
 * Todo lo que aquí se promete debe ser verdad para TODOS los productos;
 * lo que cambia por producto (tiempo de envío, garantía específica) va en
 * src/data/landings.ts.
 */

export const STORE_INFO = {
  brand: "Spina",
  legalName: "Picaro Pacuaro",
  contactEmail: "picaro.pacuaro@gmail.com",
  /** Domicilio del responsable (requerido en el aviso de privacidad). */
  address: "Presa Sanalona 12, Col. Irrigación, C.P. 11500, Ciudad de México, México",
  /** Número en formato internacional sin "+" ni espacios, ej. "5215512345678". null = sin WhatsApp aún. */
  whatsapp: null as string | null,
  /** Texto de envío por defecto. Cada landing puede sobrescribirlo con su tiempo real. */
  defaultShipping:
    "Envío gratis a todo México. El tiempo estimado de entrega se indica en cada producto y te compartimos tu número de guía en cuanto sale tu pedido.",
  footerTagline: "Productos útiles, bien elegidos, para tu día a día.",
}

/** Sellos de confianza que se muestran en todas las PDP (deben ser ciertos siempre). */
export const TRUST_BADGES: { icon: "truck" | "lock" | "shield" | "chat" | "rotate"; label: string }[] = [
  { icon: "truck", label: "Envío gratis a todo México" },
  { icon: "lock", label: "Pago 100% seguro" },
  { icon: "shield", label: "Compra protegida" },
  { icon: "chat", label: "Atención personalizada" },
]

/**
 * Formas de pago que se muestran bajo el botón de compra. Deben estar activas en Lovivo.
 * Sin `logo` sale el nombre en texto. Logos en public/img/pagos (de payment-icons, MPL-2.0).
 */
export const PAYMENT_METHODS: { name: string; logo?: string }[] = [
  { name: "Visa", logo: "/img/pagos/visa.svg" },
  { name: "Mastercard", logo: "/img/pagos/mastercard.svg" },
  { name: "PayPal", logo: "/img/pagos/paypal.svg" },
  { name: "OXXO" },
  { name: "SPEI" },
]
