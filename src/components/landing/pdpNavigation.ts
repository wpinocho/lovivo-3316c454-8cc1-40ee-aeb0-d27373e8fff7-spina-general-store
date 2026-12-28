import { useEffect } from "react"
import { useCart } from "@/contexts/CartContext"

/**
 * EDITABLE - Navegación de las páginas de producto (PDP).
 *
 * Regla de Spina: quien entra a una PDP no sale de ella por accidente. El menú
 * baja a secciones de esa misma página, el logo sube al inicio, y el carrito y
 * el pago regresan al producto, no a la portada. Ver README, "Páginas de producto".
 */

const KEY = "spina:ultimo-producto"
const PRODUCT_PATH = /^\/(productos|paquete)\/[^/?#]+$/

/** Baja a una sección de la página. La sección deja espacio para el encabezado fijo con `scroll-mt-*`. */
export const scrollToSection = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })

export const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" })

/** Recuerda la página de producto abierta, para volver a ella desde el carrito y el pago. */
export const useRememberProduct = (path?: string) => {
  useEffect(() => {
    if (!path || !PRODUCT_PATH.test(path)) return
    try {
      sessionStorage.setItem(KEY, path)
    } catch {
      // Sin almacenamiento se usa el producto del carrito
    }
  }, [path])
}

/** A dónde regresar desde el carrito o el pago: el último producto visto, el del carrito o la portada. */
export const useReturnPath = (): string => {
  const { state } = useCart()
  try {
    const saved = sessionStorage.getItem(KEY)
    if (saved && PRODUCT_PATH.test(saved)) return saved
  } catch {
    // Sigue con el carrito
  }
  const item = state.items[0]
  if (item?.type === "bundle" && item.bundle.slug) return `/paquete/${item.bundle.slug}`
  if (item?.type === "product" && item.product.slug) return `/productos/${item.product.slug}`
  return "/"
}
