import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, type Product as ProductType, type SellingPlan } from '@/lib/supabase'
import { STORE_ID } from '@/lib/config'
import { useCart } from '@/contexts/CartContext'
import { useCartUI } from '@/components/CartProvider'
import { useToast } from '@/hooks/use-toast'
import { createCheckoutFromCart } from '@/lib/checkout'
import { useCheckoutState } from '@/hooks/useCheckoutState'
import { useSettings } from '@/contexts/SettingsContext'
import { trackViewContent, trackAddToCart, tracking } from '@/lib/tracking-utils'
import { isVariantAvailable } from '@/lib/utils'
import { useSellingPlans } from '@/hooks/useSellingPlans'
import { calcSubscriptionPrice } from '@/lib/subscription-utils'
import { usePriceExperiment } from '@/hooks/usePriceExperiment'

/**
 * FORBIDDEN HEADLESS COMPONENT - HeadlessProduct
 * 
 * Este componente contiene toda la lógica de negocio de la página de producto:
 * - Fetching de producto desde Supabase
 * - Manejo de variantes y opciones
 * - Cálculos de precios e inventario
 * - Lógica de imágenes y thumbnails
 * - Funciones de agregar al carrito con tracking
 * - Estados de carga y navegación
 */

export const useProductLogic = () => {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<ProductType | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string>('')
  const [selected, setSelected] = useState<Record<string, string>>({})
  const [quantity, setQuantity] = useState(1)
  const [selectedPlan, setSelectedPlan] = useState<SellingPlan | null>(null)
  
  const { addItem, getTotalItems, clearCart } = useCart()
  const { openCart } = useCartUI()
  const { saveCheckoutState } = useCheckoutState()
  const [isBuyingNow, setIsBuyingNow] = useState(false)
  const { toast } = useToast()
  const { formatMoney, currencyCode } = useSettings()
  const { plans: sellingPlans } = useSellingPlans(product?.id)

  useEffect(() => {
    if (slug) {
      fetchProduct()
    }
  }, [slug])

  const fetchProduct = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'active')
        .eq('store_id', STORE_ID)
        .single()

      if (error || !data) {
        setNotFound(true)
        return
      }

      setProduct(data)
      // Set first image as selected
      if (data.images && data.images.length > 0) {
        setSelectedImage(data.images[0])
      }
      
      // Track ViewContent event with proper formatting
      trackViewContent({
        products: [tracking.createTrackingProduct({
          id: data.id,
          title: data.title,
          price: data.price,
          category: 'product'
        })],
        value: data.price,
        currency: tracking.getCurrencyFromSettings(currencyCode)
      })
    } catch (error) {
      console.error('Error fetching product:', error)
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  // Auto-select first available value for each option
  useEffect(() => {
    if (!product) return
    
    const options = (product as any).options
    const variants = (product as any).variants
    const hasVariants = Array.isArray(variants) && variants.length > 0
    
    if (!hasVariants || !options?.length) return
    
    const newSelected = { ...selected }
    let hasChanges = false
    
    for (const opt of options) {
      if (!selected[opt.name]) {
        const availableValues = opt.values.filter((val: string) => isOptionValueAvailable(opt.name, val))
        
        if (availableValues.length > 0) {
          newSelected[opt.name] = availableValues[0]
          hasChanges = true
        }
      }
    }
    
    if (hasChanges) {
      setSelected(newSelected)
    }
  }, [product, selected])

  const isOptionValueAvailable = (optName: string, value: string) => {
    if (!product) return false
    
    const variants = (product as any).variants
    if (!Array.isArray(variants)) return true
    
    const anyProduct = product as any
    if (anyProduct.track_inventory === false) return true
    
    return variants.some((v: any) => {
      const ov = v.options || {}
      
      if (ov[optName] !== value) return false
      
      for (const [selectedOptName, selectedValue] of Object.entries(selected)) {
        if (selectedOptName !== optName && ov[selectedOptName] !== selectedValue) {
          return false
        }
      }
      
      return isVariantAvailable(v)
    })
  }

  const getMatchingVariant = () => {
    if (!product) return undefined
    
    const options = (product as any).options
    const variants = (product as any).variants
    const hasVariants = Array.isArray(variants) && variants.length > 0
    
    if (!hasVariants || !options?.length) return undefined
    
    for (const opt of options) {
      if (!selected[opt.name]) return undefined
    }
    
    return variants?.find((v: any) => {
      const ov = v.options || {}
      return options.every((opt: any) => ov[opt.name] === selected[opt.name])
    })
  }

  const getCatalogPrice = () => {
    const matchingVariant = getMatchingVariant()
    if (matchingVariant) return matchingVariant.price
    
    const variants = (product as any)?.variants
    if (Array.isArray(variants) && variants.length > 0) {
      return Math.min(...variants.map((v: any) => v.price))
    }
    
    return product?.price || 0
  }

  // Price experiment (no-op sin manifiesto activo; V1 no aplica a suscripciones)
  const {
    resolvedPrice: experimentPrice,
    isReady: isPriceReady,
    experiment: priceExperiment,
  } = usePriceExperiment({
    productId: product?.id,
    variantId: getMatchingVariant()?.id,
    catalogPrice: getCatalogPrice(),
    disabled: !!selectedPlan,
  })
  const isPriceResolving = !isPriceReady

  const getCurrentPrice = () => experimentPrice

  const experimentCartOptions = priceExperiment
    ? {
        resolvedUnitPrice: experimentPrice,
        experiment: {
          id: priceExperiment.id,
          key: priceExperiment.key,
          variant: priceExperiment.variant,
        },
      }
    : {}

  const getCurrentCompareAt = () => {
    const matchingVariant = getMatchingVariant()
    return matchingVariant?.compare_at_price ?? product?.compare_at_price
  }

  const getCurrentImage = () => {
    const matchingVariant = getMatchingVariant()
    return matchingVariant?.image || selectedImage || product?.images?.[0] || ''
  }

  // Helper para obtener imágenes a mostrar según variante seleccionada
  const getDisplayImages = (): string[] => {
    if (!product) return []
    
    const productImages = product.images || []
    const variants = (product as any).variants as any[] | undefined
    const matchingVariant = getMatchingVariant()
    
    // Recolectar TODAS las image_urls de TODAS las variantes
    const allVariantImageUrls = new Set<string>()
    if (Array.isArray(variants)) {
      variants.forEach((v: any) => {
        if (v.image_urls && Array.isArray(v.image_urls)) {
          v.image_urls.forEach((url: string) => allVariantImageUrls.add(url))
        }
      })
    }
    
    // Encontrar imágenes generales (las que NO están en ninguna variante)
    const generalImages = productImages.filter((img: string) => !allVariantImageUrls.has(img))
    
    // Si hay variante seleccionada con image_urls
    if (matchingVariant?.image_urls && matchingVariant.image_urls.length > 0) {
      // Combinar: imágenes de variante + imágenes generales
      return [...matchingVariant.image_urls, ...generalImages]
    }
    
    // Sin variante seleccionada o variante sin image_urls: mostrar todas las del producto
    return productImages
  }

  const isInStock = () => {
    if (!product) return false
    
    const anyProduct = product as any
    if (anyProduct.track_inventory === false) return true
    
    const variants = anyProduct.variants
    if (Array.isArray(variants) && variants.length > 0) {
      const matchingVariant = getMatchingVariant()
      if (matchingVariant) {
        return isVariantAvailable(matchingVariant)
      }
      return variants.some((v: any) => isVariantAvailable(v))
    }
    
    return (anyProduct.inventory_quantity ?? 0) > 0
  }

  const handleAddToCart = () => {
    if (!product) return
    // Fail-safe: nunca comprar mientras un price experiment sigue resolviendo
    if (isPriceResolving) return
    
    const variants = (product as any).variants
    const hasVariants = Array.isArray(variants) && variants.length > 0
    const variantToAdd = hasVariants ? getMatchingVariant() : undefined
    
    if (hasVariants && !variantToAdd) {
      toast({
        title: "Selecciona opciones",
        description: "Elige una variante disponible.",
      })
      return
    }
    
    for (let i = 0; i < quantity; i++) {
      const added = addItem(product, variantToAdd, selectedPlan || undefined, undefined, experimentCartOptions)
      if (!added) {
        toast({
          title: "Solo un plan de suscripción por carrito",
          description: "Elimina la suscripción actual para agregar una diferente.",
          variant: "destructive"
        })
        return
      }
    }
    
    // Track AddToCart event with proper formatting
    const currentPrice = getCurrentPrice()
    trackAddToCart({
      products: [tracking.createTrackingProduct({
        id: product.id,
        title: product.title,
        price: currentPrice,
        category: 'product',
        variant: variantToAdd
      })],
      value: currentPrice * quantity,
      currency: tracking.getCurrencyFromSettings(currencyCode),
      num_items: quantity
    })
    
    setTimeout(() => openCart(), 300)
  }

  const handleBuyNow = async () => {
    if (!product) return
    // Fail-safe: nunca comprar mientras un price experiment sigue resolviendo
    if (isPriceResolving) return
    
    const variants = (product as any).variants
    const hasVars = Array.isArray(variants) && variants.length > 0
    const variantToAdd = hasVars ? getMatchingVariant() : undefined
    
    if (hasVars && !variantToAdd) {
      toast({
        title: "Selecciona opciones",
        description: "Elige una variante disponible.",
      })
      return
    }
    
    for (let i = 0; i < quantity; i++) {
      const added = addItem(product, variantToAdd, selectedPlan || undefined, undefined, experimentCartOptions)
      if (!added) {
        toast({
          title: "Solo un plan de suscripción por carrito",
          description: "Elimina la suscripción actual para agregar una diferente.",
          variant: "destructive"
        })
        return
      }
    }
    
    const currentP = getCurrentPrice()
    trackAddToCart({
      products: [tracking.createTrackingProduct({
        id: product.id,
        title: product.title,
        price: currentP,
        category: 'product',
        variant: variantToAdd
      })],
      value: currentP * quantity,
      currency: tracking.getCurrencyFromSettings(currencyCode),
      num_items: quantity
    })
    
    // Build cart items manually to avoid race condition with React state
    setIsBuyingNow(true)
    try {
      const buyNowItems: import('@/contexts/CartContext').CartItem[] = [{
        key: `${product.id}:${variantToAdd?.id || ''}:${selectedPlan?.id || ''}${priceExperiment ? `:exp-${priceExperiment.key}-${priceExperiment.variant}` : ''}`,
        type: 'product' as const,
        product,
        variant: variantToAdd,
        sellingPlan: selectedPlan || undefined,
        quantity,
        ...experimentCartOptions,
      }]

      const order = await createCheckoutFromCart(
        buyNowItems,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        currencyCode
      )

      // Save to useCheckoutState (localStorage) - required for checkout page
      saveCheckoutState({
        order_id: order.order_id,
        checkout_token: order.checkout_token,
        store_id: STORE_ID,
        order: order.order,
      })

      // Clear cart after successful checkout creation
      clearCart()

      try {
        sessionStorage.setItem('checkout_cart', JSON.stringify({ items: buyNowItems, total: currentP * quantity }))
        sessionStorage.setItem('checkout_order', JSON.stringify(order))
        sessionStorage.setItem('checkout_order_id', String(order.order_id))
      } catch (e) {
        console.error('Error saving to sessionStorage:', e)
      }

      navigate('/pagar')
    } catch (error) {
      console.error('Error in handleBuyNow checkout:', error)
      toast({
        title: "Error al procesar",
        description: "No se pudo crear la orden. Intenta de nuevo.",
        variant: "destructive"
      })
    } finally {
      setIsBuyingNow(false)
    }
  }

  const handleNavigateBack = () => navigate(-1)
  const handleNavigateToCart = () => navigate('/carrito')

  const handleOptionSelect = (optName: string, value: string) => {
    setSelected(prev => ({ ...prev, [optName]: value }))
  }

  const handleQuantityChange = (newQuantity: number) => {
    setQuantity(Math.max(1, newQuantity))
  }

  // Calculated values
  const options = product ? (product as any).options : undefined
  const variants = product ? (product as any).variants : undefined
  const hasVariants = Array.isArray(variants) && variants.length > 0
  const currentPrice = getCurrentPrice()
  const currentCompareAt = getCurrentCompareAt()
  const currentImage = getCurrentImage()
  const inStock = isInStock()
  const matchingVariant = getMatchingVariant()
  const displayImages = getDisplayImages()
  
  const discountPercentage = currentCompareAt && currentPrice && currentCompareAt > currentPrice 
    ? Math.round(((currentCompareAt - currentPrice) / currentCompareAt) * 100)
    : undefined

  const subscriptionPrice = selectedPlan ? calcSubscriptionPrice(currentPrice, selectedPlan) : null

  return {
    // State
    product,
    loading,
    notFound,
    selectedImage,
    selected,
    quantity,
    
    // Calculated values
    options,
    variants,
    hasVariants,
    currentPrice,
    isPriceResolving,
    priceExperiment,
    currentCompareAt,
    currentImage,
    inStock,
    matchingVariant,
    discountPercentage,
    displayImages,
    
    // Selling plans (subscriptions)
    sellingPlans,
    selectedPlan,
    setSelectedPlan,
    subscriptionPrice,
    
    // Cart info
    totalItems: getTotalItems(),
    
    // Actions
    handleAddToCart,
    handleBuyNow,
    handleNavigateBack,
    handleNavigateToCart,
    handleOptionSelect,
    handleQuantityChange,
    setSelectedImage,
    isOptionValueAvailable,
    
    // Utilities
    formatMoney,
    
    // States for UI
    canAddToCart: inStock && !isPriceResolving && (!hasVariants || !!matchingVariant),
    isBuyingNow,
    
    // Events for additional features
    onAddToCartSuccess: () => {
      console.log('Product added to cart from product page - ready for additional features')
    }
  }
}

interface HeadlessProductProps {
  children: (logic: ReturnType<typeof useProductLogic>) => React.ReactNode
}

export const HeadlessProduct = ({ children }: HeadlessProductProps) => {
  const productLogic = useProductLogic()
  
  return <>{children(productLogic)}</>
}