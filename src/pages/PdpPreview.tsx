import { useState } from "react"
import { Helmet } from "react-helmet-async"
import { Navigate, useParams } from "react-router-dom"
import { ProductPageUI } from "@/pages/ui/ProductPageUI"
import { useToast } from "@/hooks/use-toast"
import { PDP_DRAFTS } from "@/data/pdpDrafts"

/**
 * TEMPORAL - Vista previa de una PDP antes de dar de alta el producto.
 * Ruta: /vista-previa/:slug. Lee src/data/pdpDrafts.ts, no Lovivo, y sus
 * botones no compran. Cuando el producto ya existe se borra su borrador y esta
 * ruta manda a /productos/:slug.
 */
const PdpPreview = () => {
  const { slug } = useParams<{ slug: string }>()
  const product = slug ? PDP_DRAFTS[slug] : undefined
  const { toast } = useToast()
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries((product?.options ?? []).map((o) => [o.name, o.values[0]]))
  )

  // Sin borrador, el producto ya está dado de alta: va a su página real
  if (!product) return <Navigate to={`/productos/${slug}`} replace />

  const variant = product.variants.find((v) =>
    Object.entries(selected).every(([name, value]) => v.options[name] === value)
  )
  const notice = () =>
    toast({
      title: "Esta es la vista previa",
      description: "El producto todavía no está dado de alta, por eso el botón no lleva al pago.",
    })

  const logic = {
    product,
    loading: false,
    notFound: false,
    selected,
    quantity: 1,
    matchingVariant: variant ?? null,
    currentPrice: variant?.price ?? product.price,
    currentCompareAt: null,
    currentImage: product.images[0],
    displayImages: product.images,
    inStock: true,
    canAddToCart: false,
    isPriceResolving: false,
    sellingPlans: [],
    selectedPlan: null,
    formatMoney: (n: number) =>
      new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n),
    handleOptionSelect: (name: string, value: string) => setSelected((prev) => ({ ...prev, [name]: value })),
    handleQuantityChange: () => {},
    handleAddToCart: notice,
    handleBuyNow: notice,
    handleNavigateBack: () => {},
    isOptionValueAvailable: () => true,
  }

  return (
    <>
      <ProductPageUI logic={logic} />
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
    </>
  )
}

export default PdpPreview
