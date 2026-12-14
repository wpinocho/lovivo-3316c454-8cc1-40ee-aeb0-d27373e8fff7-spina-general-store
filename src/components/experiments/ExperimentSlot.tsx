import React from 'react';
import { useExperiment } from '@/hooks/useExperiment';

interface ExperimentSlotProps {
  experimentKey: string;
  variants: Record<string, React.ReactNode>;
  fallback?: React.ReactNode;
  /** Metadata opcional adjunta al evento experiment_exposure. */
  metadata?: Record<string, any>;
}

/**
 * Renders the correct variant based on a PostHog feature flag.
 * Captures `experiment_exposure` once the variant resolves.
 *
 * Usage:
 *   <ExperimentSlot
 *     experimentKey="exp-homepage-cta-color"
 *     variants={{
 *       control: <Button className="bg-green-600">Comprar</Button>,
 *       test:    <Button className="bg-purple-600">Comprar</Button>,
 *     }}
 *     fallback={<Button className="bg-green-600">Comprar</Button>}
 *   />
 */
export function ExperimentSlot({ experimentKey, variants, fallback, metadata }: ExperimentSlotProps) {
  const { variant } = useExperiment(experimentKey, metadata);

  // While loading or if flag not found, show fallback (always control/original)
  if (!variant || typeof variant !== 'string' || !(variant in variants)) {
    return <>{fallback || variants['control'] || Object.values(variants)[0]}</>;
  }

  return <>{variants[variant]}</>;
}
