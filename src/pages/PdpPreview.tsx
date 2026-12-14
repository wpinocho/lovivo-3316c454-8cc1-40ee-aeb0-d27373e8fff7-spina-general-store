import { ProductPageUI } from "@/pages/ui/ProductPageUI"

/**
 * TEMPORAL - Vista previa de la plantilla de PDP con datos de ejemplo.
 * Ruta: /plantilla-pdp. Borrar cuando exista el primer producto real.
 */

const photo = (label: string, hue: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 30% 88%)"/><stop offset="1" stop-color="hsl(${hue} 25% 76%)"/>
      </linearGradient></defs>
      <rect width="800" height="1000" fill="url(#g)"/>
      <circle cx="400" cy="460" r="190" fill="hsl(${hue} 30% 96%)" opacity="0.8"/>
      <text x="400" y="475" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="34" font-weight="700" fill="hsl(213 13% 30%)">${label}</text>
    </svg>`
  )}`

const images = [photo("Foto principal", 214), photo("Foto de uso", 40), photo("Foto de detalle", 120)]

const mockLogic = {
  product: {
    id: "plantilla-pdp",
    slug: "plantilla-pdp",
    title: "Nombre del producto de ejemplo",
    description:
      "<p>Descripción del producto: qué es, de qué está hecho y qué incluye la caja.</p>",
    images,
    options: [],
  },
  loading: false,
  notFound: false,
  selected: {},
  quantity: 1,
  matchingVariant: null,
  currentPrice: 699,
  currentCompareAt: 999,
  currentImage: images[0],
  displayImages: images,
  inStock: true,
  canAddToCart: false,
  isPriceResolving: false,
  sellingPlans: [],
  selectedPlan: null,
  formatMoney: (n: number) =>
    new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n),
  handleOptionSelect: () => {},
  handleQuantityChange: () => {},
  handleAddToCart: () => {},
  handleBuyNow: () => {},
  handleNavigateBack: () => {},
  isOptionValueAvailable: () => true,
}

const PdpPreview = () => <ProductPageUI logic={mockLogic as any} />

export default PdpPreview
