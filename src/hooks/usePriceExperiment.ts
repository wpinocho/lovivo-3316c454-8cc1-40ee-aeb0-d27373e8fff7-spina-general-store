import { useEffect, useMemo, useRef, useState } from 'react'
import posthog from 'posthog-js'
import { useFeatureFlagVariantKey } from '@posthog/react'
import { getActivePriceExperiment } from '@/experiments'
import { getPreviewVariantFor } from '@/lib/experimentPreview'
import { captureExperimentExposure } from '@/lib/experiments'
import type { ExperimentVariantKey, PriceExperimentAssignment } from '@/types/experiments'

/**
 * Runtime de price experiments.
 *
 * Reglas duras:
 * - Sin manifiesto activo (o `disabled`): precio de catálogo, cero requests, cero skeleton.
 * - El manifest define el precio MOSTRADO; Lovivo/Supabase valida `experiment_key` +
 *   `experiment_variant` al crear el checkout y determina el precio COBRADO.
 * - Cualquier dato inválido cae a `catalogPrice` y nunca rompe la página ni el carrito.
 */

const NOOP_FLAG = '__lovivo_noop_experiment__'

const isDev = import.meta.env?.DEV === true

/** true cuando PostHog ya terminó de cargar las feature flags al menos una vez. */
function useFeatureFlagsReady(enabled: boolean): boolean {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!enabled || ready) return
    let unsubscribe: (() => void) | undefined
    try {
      // Si ya hay flags cargadas, resolvemos de inmediato.
      if (typeof (posthog as any).featureFlags?.getFlags === 'function') {
        const flags = (posthog as any).featureFlags.getFlags()
        if (Array.isArray(flags) && flags.length > 0) {
          setReady(true)
          return
        }
      }
      unsubscribe = posthog.onFeatureFlags(() => setReady(true))
    } catch {
      // PostHog no disponible: no bloqueamos la compra.
      setReady(true)
    }
    return () => {
      try { unsubscribe?.() } catch { /* noop */ }
    }
  }, [enabled, ready])

  return ready
}

export interface UsePriceExperimentInput {
  productId?: string
  variantId?: string
  catalogPrice: number
  /** Desactiva el runtime (ej. suscripciones: V1 no aplica price tests). */
  disabled?: boolean
}

export interface UsePriceExperimentResult {
  resolvedPrice: number
  isReady: boolean
  isLoading: boolean
  experiment: PriceExperimentAssignment | null
}

export function usePriceExperiment({
  productId,
  variantId,
  catalogPrice,
  disabled,
}: UsePriceExperimentInput): UsePriceExperimentResult {
  const manifest = useMemo(
    () => (disabled ? null : getActivePriceExperiment(productId, variantId)),
    [disabled, productId, variantId]
  )

  const hasManifest = !!manifest

  // Hook siempre ejecutado, con una key inocua cuando no hay experimento.
  const rawFlagVariant = useFeatureFlagVariantKey(manifest?.flag_key || NOOP_FLAG)
  const previewVariant = manifest ? getPreviewVariantFor(manifest.flag_key) : null
  const rawVariant = previewVariant ?? rawFlagVariant
  const flagsReadyRaw = useFeatureFlagsReady(hasManifest)
  // Con override de preview no hace falta esperar a PostHog.
  const flagsReady = !!previewVariant || flagsReadyRaw

  const variant: ExperimentVariantKey | null =
    hasManifest && (rawVariant === 'control' || rawVariant === 'test')
      ? (rawVariant as ExperimentVariantKey)
      : null

  // Precio de presentación leído del manifiesto local.
  const localPrice = useMemo(() => {
    if (!manifest || !variant) return null
    const selectedVariant = manifest.variants.find(entry => entry.key === variant)
    const price = selectedVariant?.price
    if (typeof price === 'number' && Number.isFinite(price) && price >= 0) return price
    if (isDev) {
      console.warn(
        `[experiments] precio inválido en el manifiesto ${manifest.flag_key} (${variant}); se usa el precio de catálogo`
      )
    }
    return null
  }, [manifest, variant])

  const experiment: PriceExperimentAssignment | null =
    manifest && variant && localPrice !== null
      ? {
          id: manifest.id,
          key: manifest.flag_key,
          variant,
          displayedPrice: localPrice,
        }
      : null

  const resolvedPrice = experiment ? experiment.displayedPrice : catalogPrice

  // Sólo se bloquea la UI mientras PostHog carga las flags con manifest activo.
  const isReady = !hasManifest || flagsReady
  const isLoading = hasManifest && !flagsReady

  // Exposición: dedupe por experiment_key + variant + displayed_price
  const seenRef = useRef<Set<string>>(new Set())
  useEffect(() => {
    if (!experiment) return
    const dedupeKey = `${experiment.key}|${experiment.variant}|${experiment.displayedPrice}`
    if (seenRef.current.has(dedupeKey)) return
    seenRef.current.add(dedupeKey)
    captureExperimentExposure({
      experimentKey: experiment.key,
      experimentVariant: experiment.variant,
      experimentType: 'product_price',
      targetType: variantId ? 'variant' : 'product',
      targetId: variantId || productId,
      productId,
      displayedPrice: experiment.displayedPrice,
    })
  }, [experiment?.key, experiment?.variant, experiment?.displayedPrice, productId, variantId])

  return {
    resolvedPrice,
    isReady,
    isLoading,
    experiment,
  }
}
