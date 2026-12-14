import type {
  ExperimentManifest,
  ProductPriceExperimentManifest,
} from '@/types/experiments'

/**
 * Registry de manifiestos de experimentos.
 *
 * Cada experimento vive como un archivo JSON en esta carpeta y se carga en
 * build-time con import.meta.glob. Un JSON inválido se ignora (warn en dev) y
 * nunca rompe el build ni el runtime.
 */

/** Versión del runtime instalado en esta tienda. */
export const EXPERIMENT_RUNTIME_VERSION = 1

const isDev = import.meta.env?.DEV === true

const warn = (message: string, detail?: unknown) => {
  if (isDev) console.warn(`[experiments] ${message}`, detail ?? '')
}

const VALID_TYPES = ['ui', 'product_price']
const VALID_STATUS = ['active', 'paused', 'completed']

const isNonEmptyString = (v: any) => typeof v === 'string' && v.trim().length > 0
const isFiniteNumber = (v: any) => typeof v === 'number' && Number.isFinite(v)
const isPlainObject = (v: any) => !!v && typeof v === 'object' && !Array.isArray(v)

const isValidManifest = (raw: any, file: string): raw is ExperimentManifest => {
  const reject = (why: string) => {
    warn(`manifiesto ignorado (${why}): ${file}`)
    return false
  }

  if (!isPlainObject(raw)) return reject('no es un objeto')
  if (raw.schema_version !== 1) return reject('schema_version debe ser 1')
  if (!isNonEmptyString(raw.name)) return reject('name inválido')
  if (!isNonEmptyString(raw.flag_key)) return reject('flag_key inválido')
  if (!isNonEmptyString(raw.hypothesis)) return reject('hypothesis inválida')
  if (!VALID_TYPES.includes(raw.type)) return reject('type inválido')
  if (!VALID_STATUS.includes(raw.status)) return reject('status inválido')

  // Variantes: exactamente [control, test], 50/50, keys únicas.
  if (!Array.isArray(raw.variants)) return reject('variants no es array')
  if (raw.variants.length !== 2) return reject('se requieren exactamente 2 variantes')
  const [control, test] = raw.variants
  if (!isPlainObject(control) || control.key !== 'control') return reject('la primera variante debe ser control')
  if (!isPlainObject(test) || test.key !== 'test') return reject('la segunda variante debe ser test')
  if (control.key === test.key) return reject('variant.key duplicado')
  if (!isFiniteNumber(control.weight) || !isFiniteNumber(test.weight)) return reject('weight inválido')
  if (control.weight !== 50 || test.weight !== 50) return reject('los weights deben ser 50/50')

  if (raw.type === 'ui') {
    if (!isPlainObject(raw.target)) return reject('target debe ser objeto')
    if (!isNonEmptyString(raw.target.route)) return reject('target.route requerido')
    if (!isNonEmptyString(raw.target.component)) return reject('target.component requerido')
    if (!isPlainObject(raw.primary_metric)) return reject('primary_metric debe ser objeto')
    if (!isNonEmptyString(raw.primary_metric.event)) return reject('primary_metric.event requerido')
  }

  if (raw.type === 'product_price') {
    if (!isPlainObject(raw.target)) return reject('target debe ser objeto')
    if (!isNonEmptyString(raw.target.product_id)) return reject('target.product_id requerido')
    const variantId = raw.target.variant_id
    if (variantId !== undefined && variantId !== null && !isNonEmptyString(variantId)) {
      return reject('target.variant_id inválido')
    }
    // A/A es válido: control.price puede ser igual a test.price.
    if (!isFiniteNumber(control.price) || control.price < 0) return reject('control.price inválido')
    if (!isFiniteNumber(test.price) || test.price < 0) return reject('test.price inválido')
    if (!isPlainObject(raw.primary_metric)) return reject('primary_metric debe ser objeto')
    if (raw.primary_metric.kind !== 'revenue_per_exposed_visitor') {
      return reject('primary_metric.kind debe ser revenue_per_exposed_visitor')
    }
  }

  return true
}


const loadManifests = (): ExperimentManifest[] => {
  const out: ExperimentManifest[] = []
  try {
    const modules = import.meta.glob('./*.json', { eager: true }) as Record<string, any>
    for (const [file, mod] of Object.entries(modules)) {
      const raw = mod?.default ?? mod
      if (isValidManifest(raw, file)) out.push(raw as ExperimentManifest)
    }
  } catch (error) {
    warn('no se pudieron cargar los manifiestos', error)
  }
  return out
}

const MANIFESTS: ExperimentManifest[] = loadManifests()

export const listActiveExperiments = (): ExperimentManifest[] =>
  MANIFESTS.filter(m => m.status === 'active')

export const getActiveExperimentByFlagKey = (
  flagKey: string
): ExperimentManifest | null =>
  listActiveExperiments().find(m => m.flag_key === flagKey) ?? null

/**
 * Devuelve el price experiment activo que apunta a este producto (y variante,
 * si el manifiesto la especifica). Null si no hay ninguno.
 */
export const getActivePriceExperiment = (
  productId?: string,
  variantId?: string
): ProductPriceExperimentManifest | null => {
  if (!productId) return null
  const matches = listActiveExperiments().filter(m => {
    if (m.type !== 'product_price') return false
    const target = (m as ProductPriceExperimentManifest).target
    if (target.product_id !== productId) return false
    if (target.variant_id && target.variant_id !== variantId) return false
    return true
  }) as ProductPriceExperimentManifest[]

  if (matches.length === 0) return null
  if (matches.length > 1) {
    warn(
      `hay ${matches.length} price experiments activos para el producto ${productId}; se usa sólo uno`,
      matches.map(m => m.flag_key)
    )
    // Determinista: el flag_key menor alfabéticamente.
    return [...matches].sort((a, b) => a.flag_key.localeCompare(b.flag_key))[0]
  }
  return matches[0]
}

