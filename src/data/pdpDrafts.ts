/**
 * TEMPORAL - Productos que todavía no se dan de alta en Lovivo.
 *
 * Alimenta /vista-previa/:slug con los mismos campos que tendrá el producto
 * (tabla products). Cuando el alta existe, se borra la entrada de aquí.
 */

export interface PdpDraft {
  id: string
  slug: string
  title: string
  description: string
  price: number
  images: string[]
  options: { id: string; name: string; values: string[] }[]
  variants: { id: string; title: string; price: number; options: Record<string, string> }[]
}

// Vacío: la cinta de silicón ya está dada de alta en Lovivo.
export const PDP_DRAFTS: Record<string, PdpDraft> = {}
