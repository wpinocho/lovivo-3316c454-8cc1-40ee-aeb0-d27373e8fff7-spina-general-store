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

const CINTA = "/img/cinta-silicon"

export const PDP_DRAFTS: Record<string, PdpDraft> = {
  "cinta-silicon-lineas-expresion": {
    id: "borrador-cinta-silicon",
    slug: "cinta-silicon-lineas-expresion",
    title: "Cinta de silicón para líneas de expresión",
    description:
      "<p>Rollo de cinta de silicón suave y flexible, de 4 cm de ancho por 3 metros de largo. Se corta con tijeras, se pega sobre la piel limpia antes de dormir y se retira en la mañana.</p><p><strong>Incluye:</strong> el número de rollos que elijas, cada uno con su película protectora.</p>",
    price: 699,
    images: ["rollo", "dormida", "zonas", "medidas", "textura", "tiras"].map((n) => `${CINTA}/${n}.webp`),
    options: [{ id: "paquete", name: "Paquete", values: ["1 rollo", "2 rollos", "3 rollos"] }],
    variants: [
      { id: "1", title: "1 rollo", price: 699, options: { Paquete: "1 rollo" } },
      { id: "2", title: "2 rollos", price: 999, options: { Paquete: "2 rollos" } },
      { id: "3", title: "3 rollos", price: 1299, options: { Paquete: "3 rollos" } },
    ],
  },
}
