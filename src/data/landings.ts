/**
 * EDITABLE - Contenido de landing por producto (laboratorio Spina).
 *
 * La PDP (src/pages/ui/ProductPageUI.tsx) toma el producto de Supabase
 * (título, precio, fotos, variantes) y, si existe una entrada aquí con el
 * mismo `slug`, le agrega las secciones de landing. Sin entrada, la PDP
 * funciona igual pero solo con la información básica.
 *
 * Reglas:
 * - `shipping` debe decir el tiempo REAL de entrega de ese producto.
 * - Nada de reseñas, cifras de clientes ni claims médicos inventados:
 *   solo lo que se pueda sostener.
 * - `accent` cambia el color de acento solo en esa PDP (HSL sin "hsl()").
 */

export type LandingIcon =
  | "check"
  | "sparkles"
  | "heart"
  | "moon"
  | "sun"
  | "zap"
  | "shield"
  | "clock"
  | "leaf"
  | "hand"
  | "thermometer"
  | "feather"
  | "smile"
  | "truck"

export interface ProductLanding {
  /** Texto pequeño arriba del título, ej. "Alivio en casa". */
  eyebrow?: string
  /** Promesa principal en una línea, debajo del título. */
  subtitle?: string
  /** 3-4 beneficios cortos con palomita, junto al precio. */
  bullets?: string[]
  /** Tiempo real de entrega de este producto. */
  shipping?: string
  /** Color de acento de esta PDP, HSL sin envoltura: "214 32% 49%". */
  accent?: string
  /** Problema → solución, con imagen opcional (URL). */
  problem?: { title: string; text: string; image?: string }
  /** Beneficios en tarjetas. */
  benefits?: { title?: string; items: { icon: LandingIcon; title: string; text: string }[] }
  /** Cómo se usa, en pasos. */
  steps?: { title?: string; items: { title: string; text: string; image?: string }[] }
  /** Comparación contra la alternativa común. */
  comparison?: {
    title?: string
    ours: string
    theirs: string
    rows: { label: string; ours: boolean | string; theirs: boolean | string }[]
  }
  /** Bloque de garantía (solo si la garantía es real). */
  guarantee?: { title: string; text: string }
  faq?: { q: string; a: string }[]
}

export const LANDINGS: Record<string, ProductLanding> = {
  /**
   * Producto de demostración para la ruta /plantilla-pdp.
   * Se borra cuando exista el primer producto real.
   */
  "plantilla-pdp": {
    eyebrow: "Producto de ejemplo",
    subtitle: "Aquí va la promesa principal del producto, en una sola línea clara.",
    bullets: [
      "Beneficio principal, concreto y medible",
      "Segundo beneficio que responde una objeción",
      "Tercer beneficio sobre facilidad de uso",
    ],
    shipping: "Envío gratis. Entrega estimada de 2 a 5 días hábiles en todo México.",
    problem: {
      title: "El problema que todos conocen",
      text: "Un párrafo corto que describe el dolor del cliente con sus propias palabras, y cómo este producto lo resuelve de forma simple.",
    },
    benefits: {
      title: "Por qué te va a encantar",
      items: [
        { icon: "zap", title: "Resultado rápido", text: "Qué siente el cliente desde el primer uso." },
        { icon: "hand", title: "Fácil de usar", text: "Sin instrucciones complicadas ni accesorios extra." },
        { icon: "feather", title: "Cómodo", text: "Materiales y diseño pensados para el uso diario." },
        { icon: "shield", title: "Duradero", text: "Hecho para acompañarte mucho tiempo." },
      ],
    },
    steps: {
      title: "Cómo se usa",
      items: [
        { title: "Prepara", text: "Primer paso, en una frase." },
        { title: "Usa", text: "Segundo paso, en una frase." },
        { title: "Disfruta", text: "El resultado que obtienes." },
      ],
    },
    comparison: {
      title: "Spina vs. la alternativa de siempre",
      ours: "Este producto",
      theirs: "Lo de siempre",
      rows: [
        { label: "Se usa en casa", ours: true, theirs: false },
        { label: "Reutilizable", ours: true, theirs: false },
        { label: "Costo a largo plazo", ours: "Bajo", theirs: "Alto" },
      ],
    },
    faq: [
      { q: "¿Cuánto tarda en llegar?", a: "Se indica en cada producto. Te compartimos tu número de guía cuando sale tu pedido." },
      { q: "¿Cómo puedo pagar?", a: "Con tarjeta de crédito o débito y PayPal. El pago es 100% seguro." },
      { q: "¿Qué pasa si tengo un problema con mi pedido?", a: "Escríbenos y lo resolvemos contigo." },
    ],
  },
}

export const getLanding = (slug?: string | null): ProductLanding | null =>
  (slug && LANDINGS[slug]) || null
