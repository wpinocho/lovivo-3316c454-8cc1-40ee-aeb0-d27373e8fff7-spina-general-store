/**
 * Preview de experimentos: permite forzar una variante vía query params
 * (?lovivo_exp=<flag_key>&lovivo_variant=control|test).
 *
 * Se persiste en sessionStorage para sobrevivir a la navegación interna.
 * No afecta el comportamiento normal cuando no hay override.
 */

const KEY = 'lovivo_experiment_preview';

export interface ExperimentPreview {
  exp: string;
  variant: 'control' | 'test';
}

export function initExperimentPreview() {
  if (typeof window === 'undefined') return;
  try {
    const p = new URLSearchParams(window.location.search);
    const exp = p.get('lovivo_exp');
    const variant = p.get('lovivo_variant');
    if (exp && (variant === 'control' || variant === 'test')) {
      sessionStorage.setItem(KEY, JSON.stringify({ exp, variant }));
    }
  } catch {
    /* noop */
  }
}

export function getExperimentPreview(): ExperimentPreview | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.exp === 'string' && (parsed.variant === 'control' || parsed.variant === 'test')) {
      return parsed as ExperimentPreview;
    }
    return null;
  } catch {
    return null;
  }
}

/** Variante forzada para un flag concreto, o null si no hay override para él. */
export function getPreviewVariantFor(flagKey: string): 'control' | 'test' | null {
  const pv = getExperimentPreview();
  return pv && pv.exp === flagKey ? pv.variant : null;
}

export const isPreviewMode = () => !!getExperimentPreview();

export function clearExperimentPreview() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
}
