import { useEffect, useRef } from 'react';
import { useFeatureFlagVariantKey } from '@posthog/react';
import { trackExperimentEvent, captureExperimentExposure } from '@/lib/experiments';
import { getPreviewVariantFor } from '@/lib/experimentPreview';


interface UseExperimentMetadata {
  experimentType?: 'ui' | 'product_price';
  targetType?: string;
  targetId?: string;
  productId?: string;
  displayedPrice?: number;
  [key: string]: any;
}

/**
 * Hook for experiments that need more control than ExperimentSlot.
 * Returns the variant key and a track function for experiment-specific events.
 *
 * Usage:
 *   const { variant, track, isReady } = useExperiment('exp-checkout-layout');
 *   // variant = 'control' | 'test' | null
 *   // track('cta_clicked') → sends event with experiment context
 */
export function useExperiment(experimentKey: string, metadata?: UseExperimentMetadata) {
  const flagVariant = useFeatureFlagVariantKey(experimentKey);
  // El preview (?lovivo_exp=...&lovivo_variant=...) tiene prioridad sobre PostHog.
  const variant = getPreviewVariantFor(experimentKey) ?? flagVariant;
  const isReady = typeof variant === 'string' && !!variant;


  const { experimentType, targetType, targetId, productId, displayedPrice, ...rest } =
    metadata || {};

  // Evita exposiciones duplicadas por rerenders, pero permite registrar de nuevo
  // si cambia la variante o el precio mostrado.
  const seenRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!isReady) return;
    const dedupeKey = `${experimentKey}|${variant}|${displayedPrice ?? ''}`;
    if (seenRef.current.has(dedupeKey)) return;
    seenRef.current.add(dedupeKey);

    captureExperimentExposure({
      experimentKey,
      experimentVariant: variant as string,
      experimentType: experimentType || 'ui',
      targetType,
      targetId,
      productId,
      displayedPrice,
      metadata: rest,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experimentKey, variant, isReady, displayedPrice]);

  const track = (eventName: string, properties?: Record<string, any>) => {
    trackExperimentEvent(experimentKey, eventName, properties);
  };

  return { variant, track, isReady };
}
