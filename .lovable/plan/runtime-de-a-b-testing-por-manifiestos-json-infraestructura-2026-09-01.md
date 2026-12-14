# Runtime de A/B testing por manifiestos JSON (infraestructura, sin experimentos activos)

Verificado en el repo antes de planear:

- `ProductAdapter.tsx` **no tiene consumidores**: la única referencia a `useProductCardLogic` de ese archivo es él mismo; `ProductCardUI` usa `HeadlessProductCard`. Se deja intacto.
- Construcciones manuales de `CartItem` encontradas: `HeadlessProduct.handleBuyNow` (línea ~318) y `ProductExpressCheckout.handlePaymentMethod` (línea ~265). No hay otras.
- `src/experiments/` sólo tiene `.gitkeep`; `src/types/` no existe.
- La edge `experiment-resolve` no existe localmente (backend Lovivo); el runtime la llama vía `callEdge` y cae a `catalogPrice` ante cualquier error.

## Archivos nuevos

- **`src/types/experiments.ts`** — `ExperimentManifest`, `ExperimentVariant`, `UIExperimentManifest`, `ProductPriceExperimentManifest`, `PriceExperimentAssignment` (schema_version 1).
- **`src/experiments/index.ts`** — registry con `import.meta.glob('./*.json', { eager: true })`, validación defensiva (JSON inválido → `console.warn` sólo en dev), y `getActiveExperimentByFlagKey`, `getActivePriceExperiment(productId, variantId?)`, `listActiveExperiments`, `export const EXPERIMENT_RUNTIME_VERSION = 1`. Sin manifiestos: se conserva únicamente `.gitkeep`.
- **`src/hooks/usePriceExperiment.ts`** — entrada `{ productId, variantId?, catalogPrice, disabled? }`.
  - Hooks siempre en el mismo orden (sin early returns): manifiesto por `useMemo`, `useFeatureFlagVariantKey(flagKey ?? '__noop__')`, hook interno `useFeatureFlagsReady` basado en `posthog.onFeatureFlags`, y `useQuery` con `enabled`.
  - Sin manifiesto activo (o `disabled`): `catalogPrice`, `experiment=null`, `isReady=true`, cero requests, cero skeleton.
  - Con manifiesto activo: mientras PostHog no haya emitido `onFeatureFlags`, `isReady=false` / `isPriceResolving=true` (el `null` inicial no se interpreta como flag inexistente). Ya cargadas las flags: si la key no existe o la variante no es `control|test` → `catalogPrice`, `experiment=null`, `isReady=true`, sin llamada a la edge. Con variante válida → `experiment-resolve` (`store_id`, `product_id`, `variant_id`, `experiment_key`, `experiment_variant`), `retry:false`, queryKey estable; su respuesta es la autoridad; error → `catalogPrice`, `experiment=null`, `isReady=true`.
  - `experiment_exposure` se emite tras recibir el precio, deduplicado por `experiment_key + experiment_variant + displayed_price` en un `useRef<Set>`.
  - Devuelve `resolvedPrice`, `isReady`, `isLoading`, `experiment { id?, key, variant, displayedPrice }`.

## Archivos modificados

- **`src/contexts/PostHogContext.tsx`** — tras `init`: `register({ store_id })`, se conserva el `group('store', ...)` actual, se añade `reloadFeatureFlags()`. Sin tocar `api_host`, persistence, session recording ni el pageview manual.
- **`src/lib/experiments.ts`** — `trackExperimentEvent` intacto (+ `store_id`); nueva `captureExperimentExposure` (`experiment_exposure` con `store_id`, `experiment_key`, `experiment_type`, `experiment_variant`, `target_type`, `target_id`, `product_id`, `displayed_price`, `$pathname`), omitiendo `undefined` y sin emitir sin variante válida.
- **`src/hooks/useExperiment.ts`** — misma firma, metadata opcional, `isReady`, exposición sin duplicados por rerender (`useRef`).
- **`src/components/experiments/ExperimentSlot.tsx`** — sigue con `experimentKey` y fallback a control; metadata opcional.
- **`src/components/headless/HeadlessProductCard.tsx`** — ruta real de las cards: `currentPrice` pasa a ser `resolvedPrice`; `handleAddToCart` envía `resolvedUnitPrice` y `experiment` al carrito y usa el precio autorizado en el tracking; nuevos `isPriceResolving`, `priceExperiment`; `canAddToCart=false` mientras resuelve.
- **`src/components/headless/HeadlessProduct.tsx`** — misma integración en PDP (`getCurrentPrice` → precio autorizado); `handleAddToCart` y `handleBuyNow` transportan `resolvedUnitPrice` + `experiment` (el `buyNowItems` manual incluido); se pasa `disabled` al hook cuando hay `selectedPlan` (V1 no aplica price tests a suscripciones); expone `isPriceResolving`, `priceExperiment`, y `canAddToCart` incluye `!isPriceResolving`.
- **`src/components/ProductExpressCheckout.tsx`** — nuevas props `priceExperiment` y `resolvedUnitPrice` (default `unitPrice`); `buyNowItems` incluye `resolvedUnitPrice` y `experiment`; el PaymentIntent sigue mandando `unitPrice` por compatibilidad (no es autoridad); al pasar `disabled=true` se limpia `paymentRequest` y se llama `onAvailabilityChange(false)` para no dejar un wallet montado con precio viejo.
- **`src/pages/ui/ProductPageUI.tsx`** — skeleton sólo donde se muestra el precio cuando `isPriceResolving`; `Agregar al carrito`, `Comprar ahora`, express checkout y los sticky de desktop y mobile pasan a usar `canAddToCart`/`isPriceResolving` además de `inStock`; se pasa `logic.priceExperiment` al express checkout.
- **`src/components/ui/ProductCardUI.tsx`** — skeleton del ancho del precio y botón deshabilitado sólo mientras `isPriceResolving`.
- **`src/contexts/CartContext.tsx`** — `CartProductItem` gana `resolvedUnitPrice?` y `experiment?{ id?, key, variant }`; `addItem` los acepta en `options`; `getItemPrice` usa `resolvedUnitPrice ?? variant.price ?? product.price`; la key incluye `experiment.key`/`variant` cuando existen (nunca fusiona assignments distintos). Intactos sellingPlan, BOGO, customización, previewImageUrl, bundles y persistencia.
- **`src/lib/cart-utils.ts`** — key de dedupe = `product_id : variant_id : selling_plan_id : experiment_key : experiment_variant`; se añaden `experiment_id`, `experiment_key`, `experiment_variant` a items de producto (nunca con `sellingPlan`, nunca en bundles); no se envía precio.
- **`src/lib/checkout.ts`** — `analytics_distinct_id: posthog.get_distinct_id()` en el payload; attribution, customer, direcciones, notas, moneda y descuentos intactos; `updateCheckout` sigue mandando metadata de experimento en items.
- **`src/lib/supabase.ts`** — `experiment_id?`, `experiment_key?`, `experiment_variant?` en `CheckoutItem` y `OrderItem`; `analytics_distinct_id?` en `CheckoutPayload` y `Order`.

No se tocan `StripePayment.tsx` ni PayPal.

## Fallback

Sin manifiestos, manifiesto pausado, flag inexistente, variante inválida o edge caída: precio de catálogo, `experiment=null`, `isReady=true`, sin skeleton y sin requests. El navegador nunca envía precio como autoridad; el backend cobra desde `store_experiments` usando la metadata del item.

## Cómo crea experimentos el agente

- **UI test**: JSON en `src/experiments/` con `type:'ui'` y `flag_key` igual al flag de PostHog, más `ExperimentSlot`/`useExperiment` en el punto de UI.
- **Price test**: JSON con `type:'product_price'` y `target: { product_id, variant_id? }`; el runtime lo aplica solo en PDP y cards de ese producto, sin tocar componentes.

## Quality gates

`npm run build` más revisión de los cuatro caminos (card → Add to Cart, PDP → Add to Cart, PDP → Comprar ahora, PDP → Apple/Google Pay): en todos, `resolvedUnitPrice` y la metadata de experimento llegan a `cartToApiItems`/`createCheckoutFromCart`. Además: sin manifiestos todo igual, fallback a control, price test sólo en su producto, mismo precio en PDP/cards/carrito/checkout, recarga conserva variante, cambiar cantidad conserva precio y metadata, bundles y selling plans intactos, y `src/experiments/` termina sólo con `.gitkeep`.
