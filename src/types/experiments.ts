/**
 * Tipos del runtime de experimentos (A/B testing) del storefront.
 *
 * Los experimentos se declaran como archivos JSON dentro de `src/experiments/`.
 * PostHog controla la asignación de variantes; Lovivo/Supabase es la autoridad
 * de precios (el manifiesto NUNCA es autoridad de cobro).
 */

export type ExperimentVariantKey = 'control' | 'test'

export type ExperimentType = 'ui' | 'product_price'

export type ExperimentStatus = 'active' | 'paused' | 'completed'

export interface ExperimentVariant {
  key: ExperimentVariantKey
  name: string
  weight: number
  /** Sólo informativo para price tests. No se usa como precio autoritativo. */
  price?: number
}

export interface BaseExperimentManifest {
  schema_version: 1
  name: string
  flag_key: string
  type: ExperimentType
  status: ExperimentStatus
  hypothesis: string
  target: Record<string, any>
  variants: ExperimentVariant[]
  primary_metric: Record<string, any>
  /** Opcional: id del experimento en Lovivo (store_experiments). */
  id?: string
}

export interface UIExperimentManifest extends BaseExperimentManifest {
  type: 'ui'
}

export interface ProductPriceExperimentManifest extends BaseExperimentManifest {
  type: 'product_price'
  target: {
    product_id: string
    variant_id?: string
    [key: string]: any
  }
}

export type ExperimentManifest = UIExperimentManifest | ProductPriceExperimentManifest

/** Asignación resuelta de un price experiment (precio autorizado por backend). */
export interface PriceExperimentAssignment {
  id?: string
  key: string
  variant: ExperimentVariantKey
  displayedPrice: number
}
