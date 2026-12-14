import posthog from 'posthog-js';
import { STORE_ID } from '@/lib/config';
import { getPreviewVariantFor } from '@/lib/experimentPreview';

/**
 * Track a custom event with experiment context attached.
 * Automatically reads the current variant from PostHog and includes it in the event.
 *
 * Usage:
 *   trackExperimentEvent('exp-homepage-cta-color', 'cta_clicked', { position: 'hero' });
 */
export function trackExperimentEvent(
  experimentKey: string,
  eventName: string,
  properties?: Record<string, any>
) {
  const variant = getPreviewVariantFor(experimentKey) ?? posthog.getFeatureFlag(experimentKey);
  if (variant) {
    posthog.capture(eventName, {
      ...properties,
      store_id: STORE_ID,
      experiment_key: experimentKey,
      experiment_variant: variant,
    });
  }
}


export interface ExperimentExposurePayload {
  experimentKey: string;
  experimentVariant?: string | null;
  experimentType?: 'ui' | 'product_price';
  targetType?: string;
  targetId?: string;
  productId?: string;
  displayedPrice?: number;
  metadata?: Record<string, any>;
}

/**
 * Emite el evento canónico `experiment_exposure`.
 * No captura nada si no hay una variante resuelta válida.
 */
export function captureExperimentExposure({
  experimentKey,
  experimentVariant,
  experimentType,
  targetType,
  targetId,
  productId,
  displayedPrice,
  metadata,
}: ExperimentExposurePayload) {
  if (!experimentKey || !experimentVariant || typeof experimentVariant !== 'string') return;

  const props: Record<string, any> = {
    ...(metadata || {}),
    store_id: STORE_ID,
    experiment_key: experimentKey,
    experiment_variant: experimentVariant,
    experiment_type: experimentType,
    target_type: targetType,
    target_id: targetId,
    product_id: productId,
    displayed_price: displayedPrice,
    $pathname: typeof window !== 'undefined' ? window.location.pathname : undefined,
  };

  // Omitir propiedades undefined
  for (const key of Object.keys(props)) {
    if (props[key] === undefined) delete props[key];
  }

  posthog.capture('experiment_exposure', props);
}
