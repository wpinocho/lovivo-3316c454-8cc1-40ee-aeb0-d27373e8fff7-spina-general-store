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

// Ruta relativa: vite.config.ts también lee este archivo al compilar
import { STORE_INFO } from "./storeInfo"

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

/** Secciones de la landing que pueden salir en el menú, en el orden de la página. */
export type LandingNavKey = "how" | "zones" | "steps" | "guarantee" | "faq"

/** Id de cada sección en la página y su texto en el menú. */
export const LANDING_NAV: Record<LandingNavKey, { id: string; label: string }> = {
  how: { id: "como-funciona", label: "Cómo funciona" },
  zones: { id: "zonas", label: "Dónde se usa" },
  steps: { id: "como-se-usa", label: "Cómo se usa" },
  guarantee: { id: "garantia", label: "Garantía" },
  faq: { id: "preguntas", label: "Preguntas" },
}

export interface LandingPhoto {
  src: string
  alt: string
  /** Versión de 800 px para celular. */
  small?: string
  /** Miniatura de 160 px. */
  thumb?: string
}

export interface ProductLanding {
  /** Cambia el texto de alguna opción del menú solo en este producto. */
  nav?: Partial<Record<LandingNavKey, string>>
  /** Texto pequeño arriba del título, ej. "Alivio en casa". */
  eyebrow?: string
  /** Promesa principal en una línea, debajo del título. */
  subtitle?: string
  /** 3-4 beneficios cortos con palomita, junto al precio. */
  bullets?: string[]
  /** Tiempo real de entrega de este producto. */
  shipping?: string
  /** Los mismos días hábiles de `shipping`, para mostrar la fecha estimada bajo el botón. */
  delivery?: { min: number; max: number }
  /**
   * Fotos de la galería, cuadradas y con un solo mensaje cada una. La primera
   * abre la página; después va la foto del paquete elegido y luego el resto.
   * Sin esto, la galería usa las fotos del producto en Lovivo.
   */
  gallery?: LandingPhoto[]
  /** Título del producto, igual que en Lovivo: sale en pantalla antes de que responda la base. */
  title?: string
  /** Color de acento de esta PDP, HSL sin envoltura: "214 32% 49%". */
  accent?: string
  /** Problema → solución, con imagen opcional (URL). */
  problem?: { title: string; text: string; image?: string; imageAlt?: string }
  /** Por qué funciona, con dibujo o foto. */
  how?: { title: string; text: string; image?: string; imageAlt?: string; points?: string[] }
  /** Beneficios en tarjetas. */
  benefits?: { title?: string; items: { icon: LandingIcon; title: string; text: string }[] }
  /** Datos del producto en grande, ej. cuánto rinde. Solo medidas reales. */
  stats?: { title?: string; items: { value: string; label: string }[] }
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
  guarantee?: { title: string; text: string; terms?: string[]; image?: string; imageAlt?: string }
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
    items: Record<string, { units: number; note?: string; badge?: string; image?: string; small?: string; thumb?: string }>
  }
  /** Zonas o situaciones donde se usa, con imagen. */
  zones?: { title: string; text?: string; image?: string; imageAlt?: string; items: { title: string; text: string }[] }
  faq?: { q: string; a: string }[]
  /** Cierre de la página, con foto de fondo. */
  closing?: { title: string; image?: string }
}

/** Fotos de la cinta: public/img/cinta-silicon */
const CINTA = "/img/cinta-silicon"

/** Una foto con sus tres tamaños: original, 800 px (carpeta 800) y miniatura de 160 px (carpeta mini). */
const cintaFoto = (name: string) => ({
  src: `${CINTA}/${name}.webp`,
  small: `${CINTA}/800/${name}.webp`,
  thumb: `${CINTA}/mini/${name}.webp`,
})
const cintaPaquete = (name: string) => {
  const { src, small, thumb } = cintaFoto(name)
  return { image: src, small, thumb }
}

export const LANDINGS: Record<string, ProductLanding> = {
  /** LAB-001 · Cinta de silicón */
  "cinta-silicon-lineas-expresion": {
    title: "Cinta de silicón para líneas de expresión",
    eyebrow: "Cuidado de noche",
    subtitle: "Pégala en el entrecejo o la frente, duerme y despierta con la piel más lisa a la vista.",
    accent: "16 42% 46%",
    nav: { zones: "Dónde se pone" },
    gallery: [
      { ...cintaFoto("g-promesa"), alt: "Despierta con la piel más lisa a la vista. Mujer con una tira de cinta en la frente" },
      { ...cintaFoto("g-como-funciona"), alt: "No es una crema, sostiene tu piel. Dibujo de la piel sin cinta y con cinta" },
      { ...cintaFoto("g-zonas"), alt: "Una cinta para varias zonas: frente, entrecejo, sonrisa y cuello" },
      { ...cintaFoto("g-pasos"), alt: "Listo en 2 minutos: limpia y seca, corta a tu medida, pega y duerme" },
      { ...cintaFoto("g-rinde"), alt: "Un rollo rinde 3 metros, unas 30 tiras de 10 cm" },
      { ...cintaFoto("textura"), alt: "Cinta de silicón separándose de su película protectora" },
      { ...cintaFoto("g-garantia"), alt: "30 noches para probarla o te devolvemos tu dinero" },
    ],
    bullets: [
      "Sostiene la piel mientras duermes",
      "La cortas a tu medida",
      "Cada tira se usa hasta 7 noches",
      "Unas 30 tiras por rollo",
    ],
    shipping:
      "Envío gratis a todo México. Llega de 3 a 7 días hábiles. Si pagas en OXXO o por SPEI, tu pedido sale cuando se confirma el pago.",
    delivery: { min: 3, max: 7 },
    packs: {
      title: "Elige tu paquete",
      option: "Paquete",
      recommended: "2 rollos",
      unit: "rollo",
      items: {
        "1 rollo": { units: 1, note: "Para probarla", ...cintaPaquete("rollo") },
        "2 rollos": { units: 2, note: "Uno en uso y otro de repuesto", badge: "Recomendado", ...cintaPaquete("rollos-2") },
        "3 rollos": { units: 3, note: "El menor precio por rollo", ...cintaPaquete("rollos-3") },
      },
    },
    problem: {
      title: "Dormiste ocho horas y te preguntan si estás enojada",
      text: "La línea del entrecejo se queda marcada aunque hayas descansado. No es cansancio: es el gesto que repites todo el día y también dormida.",
      image: `${CINTA}/espejo.webp`,
      imageAlt: "Mujer viéndose al espejo en la mañana",
    },
    how: {
      title: "La crema humecta. La cinta sostiene.",
      text: "Cuando frunces, la piel se dobla siempre en el mismo lugar. El silicón se pega a la piel y no la deja doblarse mientras duermes.",
      image: `${CINTA}/como-funciona.webp`,
      imageAlt: "Dibujo: sin cinta el gesto dobla la piel, con cinta se mantiene plana",
      points: ["Sin agujas", "Sin cremas", "Sin citas"],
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
    stats: {
      title: "Un rollo rinde",
      items: [
        { value: "3 m", label: "de cinta, de 4 cm de ancho" },
        { value: "30", label: "tiras de 10 cm, aprox." },
        { value: "Hasta 7", label: "noches con la misma tira" },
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
      image: `${CINTA}/mujer-rollo.webp`,
      imageAlt: "Mujer mostrando el rollo de cinta de silicón",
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
      { q: "¿Se despega en la noche?", a: "Pega mejor en piel limpia y seca: la crema y el aceite la aflojan. Si usas crema, póntela en otra zona. Cuando la tira ya no pegue bien, corta una nueva." },
      { q: "¿Cuánto dura un rollo?", a: "Salen unas 30 tiras de 10 cm. Si cada tira te dura 3 noches, un rollo te alcanza para unos 3 meses." },
      { q: "¿Sirve para piel sensible?", a: "Prueba antes un pedacito en el brazo. No la uses sobre heridas o piel irritada." },
      { q: "¿Puedo pagar en efectivo?", a: "Sí, en OXXO. También puedes pagar con SPEI, tarjeta o PayPal." },
      { q: "¿Cuánto tarda en llegar?", a: "De 3 a 7 días hábiles, y te mandamos tu número de guía." },
      { q: "¿Se nota si la uso de día?", a: "Sí, es del color de la piel pero se ve. Está pensada para la noche." },
      { q: "¿Duele al quitarla?", a: "Despégala despacio desde una orilla. Si te irrita, deja de usarla y descansa la piel unos días." },
    ],
    closing: { title: "Que tu piel también descanse", image: `${CINTA}/dormida.webp` },
  },
}

/**
 * Menú de una página de producto: solo secciones que ese producto sí tiene.
 * Para sumar una sección (por ejemplo, opiniones reales) agrégala a
 * LANDING_NAV y ponle su `id` en LandingSections.
 */
export const getLandingNav = (landing: ProductLanding | null): { id: string; label: string }[] => {
  if (!landing) return []
  const has: Record<LandingNavKey, boolean> = {
    how: !!landing.how,
    zones: !!landing.zones?.items.length,
    steps: !!landing.steps?.items.length,
    guarantee: !!landing.guarantee,
    faq: !!landing.faq?.length,
  }
  return (Object.keys(LANDING_NAV) as LandingNavKey[])
    .filter((key) => has[key])
    .map((key) => ({ id: LANDING_NAV[key].id, label: landing.nav?.[key] ?? LANDING_NAV[key].label }))
}

export const getLanding = (slug?: string | null): ProductLanding | null =>
  (slug && LANDINGS[slug]) || null
