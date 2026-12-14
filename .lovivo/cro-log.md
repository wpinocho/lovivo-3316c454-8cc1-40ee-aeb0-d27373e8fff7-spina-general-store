# CRO Log
<!-- This file is maintained by Lovivo AI to track conversion optimization work.
     READ this file before starting any CRO analysis to avoid repeating past work.
     UPDATE this file after every change with hypothesis, implementation, and results.

     WHEN TO READ this file:
     - User asks anything about conversion, funnel, drop-off, A/B test, experiment, CRO.
     - You're about to make a change that could affect conversion (PDP layout, CTA copy,
       hero, checkout, pricing display, urgency, social proof).
     - You're analyzing PostHog data and want to know what's already been tried.

     WHEN TO WRITE to this file:
     - You logged a hypothesis or made a CRO change.
     - You created / launched / stopped a survey or experiment.
     - You analyzed funnel data and drew a conclusion worth remembering.
     - A change was disproven (add to "Ruled Out" so you don't repeat it). -->

## Baseline
<!-- Record your funnel metrics here BEFORE making changes. Update with new baselines after significant changes. -->
<!-- Example:
- **Date**: 2026-03-25
- **Period**: 7 days
- **Funnel**: pageview(225) → viewcontent(203, 90%) → photo_uploaded(8, 3.9%) → addtocart(1) → purchase(0)
- **Bottleneck**: viewcontent → photo_uploaded (96% drop-off)
- **Device split**: Mobile 67%, Desktop 33%
- **Top sources**: direct 45%, meta ads 30%, organic 25%
-->

## Changes
<!-- Log every CRO change. Format:
### YYYY-MM-DD — Short description
- **Hypothesis**: What you think is wrong and why this change should fix it
- **Change**: What was actually modified
- **Files**: Which files were edited
- **Metric to watch**: Which conversion step should improve
- **Result**: (fill in after 5-7 days) before% → after%, verdict: ✅ kept / ❌ reverted / ➡️ inconclusive
-->

### 2026-08-25 — Instrumentación de diagnóstico del checkout en PostHog
- **Hypothesis**: Sin visibilidad de fallos (declines, validación, wallets, cupones) no se puede priorizar CRO en /pagar.
- **Change**: Nuevos eventos PostHog-only: `checkout_submit`, `payment_failed` (error_type tipificado), `payment_method_selected`, `checkout_error` (stage), `payment_pending` (OXXO/SPEI), `discount_applied`, `discount_failed`. Híbrido Meta+PostHog: `AddPaymentInfo` (una vez al completar PaymentElement). Errores sanitizados (sin PII, máx 300 chars); reintentos con event_id único por intento.
- **Files**: src/lib/tracking-utils.ts, src/components/StripePayment.tsx, src/components/PaypalExpressButton.tsx, src/lib/checkout.ts, src/adapters/CheckoutAdapter.tsx
- **Metric to watch**: funnel initiatecheckout → checkout_submit → purchase; tasa de payment_failed por error_type.
- **Result**: (pendiente)

## Active Experiments
<!-- A/B tests currently running. Include flag_key, start date, variants, and target metric. -->
None

## Ruled Out
<!-- Changes that were tried and didn't work, or hypotheses that were disproven.
     This prevents repeating failed approaches. -->
None

## Micro-Events Status
<!-- Track which micro-events have been instrumented for the main drop-off step.
     Check items as they're added to the codebase. -->
<!-- Example:
- [ ] element_visible (tracks if the key UI element enters viewport)
- [ ] cta_clicked
- [ ] action_started
- [ ] action_completed
- [ ] action_failed (with error_type property)
-->
