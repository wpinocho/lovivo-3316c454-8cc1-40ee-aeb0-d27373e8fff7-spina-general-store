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

import { STORE_INFO } from "@/data/storeInfo"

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
  | "scissors"
  | "rotate"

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
  problem?: { title: string; text: string; image?: string; imageAlt?: string }
  /** Beneficios en tarjetas. */
  benefits?: { title?: string; items: { icon: LandingIcon; title: string; text: string }[] }
  /** Cómo se usa, en pasos. */
  steps?: { title?: string; items: { title: string; text: string; image?: string; imageAlt?: string }[] }
  /** Comparación contra la alternativa común. */
  comparison?: {
    title?: string
    ours: string
    theirs: string
    rows: { label: string; ours: boolean | string; theirs: boolean | string }[]
  }
  /**
   * Garantía propia de ESTE producto (solo si es real). Aplica por encima de la
   * política general de Términos, que cubre únicamente producto sin usar.
   * `terms` lleva las condiciones completas: plazo, si aplica usado, cómo se
   * pide y quién paga el regreso.
   */
  guarantee?: { title: string; text: string; terms?: string[] }
  /**
   * Tarjetas de paquete en lugar de los botones de variante.
   * `option` es el nombre de la opción en Lovivo; `items` usa el mismo texto
   * que los valores de esa opción. `units` calcula el precio por pieza.
   */
  packs?: {
    title: string
    option: string
    /** Valor que aparece seleccionado al abrir la página. */
    recommended: string
    /** Unidad para el precio por pieza, ej. "rollo". */
    unit: string
    items: Record<string, { units: number; note?: string; badge?: string; image?: string }>
  }
  /** Zonas o situaciones donde se usa, con imagen. */
  zones?: { title: string; text?: string; image?: string; imageAlt?: string; items: { title: string; text: string }[] }
  faq?: { q: string; a: string }[]
}

/** Fotos de la cinta: public/img/cinta-silicon */
const CINTA = "/img/cinta-silicon"

export const LANDINGS: Record<string, ProductLanding> = {
  /** LAB-001 · Cinta de silicón */
  "cinta-silicon-lineas-expresion": {
    eyebrow: "Cuidado de noche",
    subtitle: "Pégala en el entrecejo o la frente, duerme y despierta con la piel más lisa a la vista.",
    accent: "16 42% 46%",
    bullets: [
      "Mantiene la piel quieta mientras duermes",
      "La cortas a tu medida",
      "Cada tira se reutiliza hasta 7 noches",
      "3 metros por rollo: hasta 30 tiras de 10 cm",
    ],
    shipping:
      "Envío gratis a todo México. Llega de 2 a 5 días hábiles. Si pagas en OXXO o por SPEI, tu pedido sale cuando se confirma el pago.",
    packs: {
      title: "Elige tu paquete",
      option: "Paquete",
      recommended: "2 rollos",
      unit: "rollo",
      items: {
        "1 rollo": { units: 1, note: "Para probarla", image: `${CINTA}/rollo.webp` },
        "2 rollos": { units: 2, note: "Uno para ti y otro de repuesto", badge: "Recomendado", image: `${CINTA}/rollos-2.webp` },
        "3 rollos": { units: 3, note: "El menor precio por rollo", image: `${CINTA}/rollos-3.webp` },
      },
    },
    problem: {
      title: "Dormiste ocho horas y te preguntan si estás enojada",
      text: "La línea del entrecejo se queda marcada aunque hayas descansado. Una crema humecta, pero no sostiene la piel. Esta cinta la mantiene lisa toda la noche.",
      image: `${CINTA}/espejo.webp`,
      imageAlt: "Mujer viéndose al espejo en la mañana",
    },
    zones: {
      title: "Dónde se pone",
      text: "Corta la tira del tamaño de la zona. Estas medidas te sirven para empezar.",
      image: `${CINTA}/zonas.webp`,
      imageAlt: "Mujer con tiras de cinta de silicón en la frente y el entrecejo",
      items: [
        { title: "Entrecejo", text: "Una tira de 4 cm" },
        { title: "Frente", text: "Una tira de 10 cm" },
        { title: "Contorno de la sonrisa", text: "5 cm por lado, a la mitad de ancho" },
        { title: "Cuello", text: "A tu medida" },
      ],
    },
    benefits: {
      title: "Por qué te va a gustar",
      items: [
        { icon: "moon", title: "Trabaja mientras duermes", text: "Te la pones y te olvidas." },
        { icon: "scissors", title: "A tu medida", text: "La cortas con tijeras para cada zona." },
        { icon: "rotate", title: "Se reutiliza", text: "No tiras un parche cada noche." },
        { icon: "clock", title: "Sin agujas", text: "Dos minutos antes de dormir." },
      ],
    },
    steps: {
      title: "Cómo se usa",
      items: [
        { title: "Limpia", text: "La piel va limpia y seca, sin crema ni aceite.", image: `${CINTA}/paso-limpia.webp`, imageAlt: "Mujer secándose la cara con una toalla" },
        { title: "Corta y pega", text: "Presiona unos segundos y déjala de 6 a 8 horas.", image: `${CINTA}/paso-corta.webp`, imageAlt: "Manos cortando la cinta con tijeras" },
        { title: "Despega y guarda", text: "Regrésala a su película para la siguiente noche.", image: `${CINTA}/paso-guarda.webp`, imageAlt: "Tira de cinta sobre su película protectora" },
      ],
    },
    comparison: {
      title: "Cinta o crema de noche",
      ours: "Cinta",
      theirs: "Crema",
      rows: [
        { label: "Sostiene la piel mientras duermes", ours: true, theirs: false },
        { label: "Se corta a tu medida", ours: true, theirs: false },
        { label: "Se reutiliza", ours: true, theirs: false },
        { label: "Humecta con ingredientes activos", ours: false, theirs: true },
      ],
    },
    guarantee: {
      title: "30 noches para probarla",
      text: "Si no te gusta, te devolvemos tu dinero, aunque ya la hayas usado.",
      terms: [
        "Las 30 noches cuentan desde el día en que recibes tu pedido.",
        `Escríbenos a ${STORE_INFO.contactEmail} con tu número de pedido dentro de ese plazo.`,
        "El rollo que ya abriste no lo tienes que regresar.",
        "Si compraste varios, nos regresas los que sigan cerrados y nosotros pagamos esa guía.",
        "Te devolvemos el total que pagaste, por el mismo medio de pago. Si pagaste en OXXO o por SPEI, te pedimos una cuenta para transferirte.",
      ],
    },
    faq: [
      { q: "¿Quita las arrugas?", a: "No las borra. Ayuda a que la piel amanezca más lisa. El efecto es temporal y se mantiene con el uso." },
      { q: "¿Cuándo se nota?", a: "Puedes notarlo desde la primera mañana. Depende de tu piel y de qué tan marcada esté la línea." },
      { q: "¿Se despega en la noche?", a: "Pega mejor en piel limpia y seca. Si usas crema, póntela en otra zona." },
      { q: "¿Cuánto dura un rollo?", a: "Salen hasta 30 tiras de 10 cm, y cada una se usa varias noches." },
      { q: "¿Sirve para piel sensible?", a: "Prueba antes un pedacito en el brazo. No la uses sobre heridas o piel irritada." },
      { q: "¿Puedo pagar en efectivo?", a: "Sí, en OXXO. También puedes pagar con SPEI, tarjeta o PayPal." },
      { q: "¿Cuánto tarda en llegar?", a: "De 2 a 5 días hábiles, y te mandamos tu número de guía." },
    ],
  },
}

export const getLanding = (slug?: string | null): ProductLanding | null =>
  (slug && LANDINGS[slug]) || null
