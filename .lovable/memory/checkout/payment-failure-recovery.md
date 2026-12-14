---
name: Recuperación de pagos rechazados y cancelaciones
description: Banner persistente en /pagar con motivo humanizado + alternativas; PayPal cancel/error; eventos payment_retry / payment_cancelled
type: feature
---

Los pagos rechazados NO se comunican con toasts efímeros. Patrón (estilo Shopify):

- `src/lib/payment-errors.ts` — `describePaymentError(code, message, type)` traduce códigos Stripe
  (`card_declined`, `insufficient_funds`, `expired_card`, `incorrect_cvc`, `authentication_required`,
  `processing_error`, etc.) y tipos internos (`backend`, `paypal_create`, `paypal_capture`, `paypal_sdk`).
  `buildAlternativesHint()` arma la frase de alternativas SOLO con métodos habilitados
  (`paymentMethods.card/oxxo/spei` + `paypalEnabled` + Link).
- `src/components/PaymentErrorBanner.tsx` — banner persistente reutilizable, `tone: 'error' | 'notice'`.
- `StripePayment.tsx` — estado `paymentBanner`, `failPayment()`, `noticePayment()`, `beginPaymentAttempt()`.
  El contenedor raíz tiene `id="checkout-payment"` y se hace scroll al fallar. Los toasts destructivos de
  ramas de pago fueron reemplazados por el banner; validaciones de formulario/envío siguen con toast.
- `PaypalExpressButton.tsx` — `onCancel` (aviso neutral, conserva carrito/dirección/teléfono) y `onError`.

Nunca se limpia el carrito en un fallo o cancelación.

Eventos PostHog añadidos: `payment_cancelled` (con `reason`) y `payment_retry`
(`previous_error_code`, `previous_error_type`, `previous_method`, `new_method`, `attempt`).
