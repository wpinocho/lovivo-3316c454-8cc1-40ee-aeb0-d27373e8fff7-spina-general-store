# Plan: Instrumentación de eventos de checkout en PostHog

## Diagnóstico (verificado en código)

Lo que YA se envía a PostHog hoy:
- `purchase` (vía `trackPurchase` → `trackHybrid` → `posthog.capture`) en pago exitoso, con `event_id` determinístico.
- `initiatecheckout` al entrar a `/pagar` (`CheckoutAdapter.tsx:166`).
- `meta_capi_error` cuando CAPI falla (`tracking-utils.ts:345`).
- `viewcontent`, `addtocart`, etc. en el resto del funnel.

Lo que FALTA (los errores solo muestran un toast y se pierden):
- **Pago fallido**: en `StripePayment.tsx` hay ~8 ramas de error (`submitError`, `result.error`, 3DS, express wallet) que solo hacen `toast({variant:"destructive"})` — ninguna llega a PostHog.
- **Clic en "Pagar"**: no hay evento al enviar el formulario de pago.
- **Método de pago**: no se registra qué método eligió el usuario (tarjeta, Link, OXXO, SPEI, Google Pay, Apple Pay, PayPal).
- **PayPal**: `PaypalExpressButton.tsx` tampoco reporta errores de create/capture a PostHog.
- **Errores de backend**: fallos de `checkout-create` / `checkout-update` / `shipping-rates` no se registran.
- **Info de pago**: no hay `add_payment_info` cuando el usuario completa datos de tarjeta.

## Cambios

### 1. `src/lib/tracking-utils.ts` — nuevos helpers PostHog-only
Agregar funciones ligeras que solo mandan a PostHog (sin Meta/CAPI, son eventos de diagnóstico, no de ads):
- `trackCheckoutSubmit(data)` → evento `checkout_submit` (clic en pagar, con método, monto, nº items).
- `trackPaymentFailed(data)` → evento `payment_failed` con `error_type` (stripe_validation | stripe_confirm | 3ds | express_wallet | paypal_create | paypal_capture | backend), `error_message` (sanitizado), método, monto.
- `trackPaymentMethodSelected(method)` → evento `payment_method_selected`.
- `trackCheckoutError(stage, message)` → evento `checkout_error` para fallos de edge functions.
- `trackAddPaymentInfo(data)` → evento estándar `addpaymentinfo` híbrido (Meta + PostHog) cuando el PaymentElement está completo.

Todos con `event_id` determinístico donde aplique (`payment_failed_<orderId>` con contador de intento para no deduplicar reintentos legítimos).

### 2. `src/components/StripePayment.tsx`
- `checkout_submit` al hacer clic en el botón de pagar (flujo normal y express).
- `payment_failed` en cada rama de error existente (líneas ~296, 309, 326, 398, 508, 538, 554, 616, 690) incluyendo `error_type` y método (card / link / oxxo / spei / express wallet gpay-applepay).
- `payment_method_selected` cuando cambia el método en el PaymentElement (onChange) y cuando se abre un express wallet.
- `add_payment_info` cuando el PaymentElement reporta `complete: true`.

### 3. `src/components/PaypalExpressButton.tsx`
- `checkout_submit` con método `paypal` al crear la orden.
- `payment_failed` en errores de `paypal-create-order` y `paypal-capture-order` (hoy solo van a toast/console).

### 4. `src/adapters/CheckoutAdapter.tsx` / `src/lib/checkout.ts`
- `checkout_error` con `stage: 'checkout-create' | 'checkout-update' | 'shipping-rates'` cuando `callEdge` falla, incluyendo mensaje sanitizado.

### 5. Resumen de eventos resultantes en PostHog
```text
viewcontent → addtocart → initiatecheckout → addpaymentinfo
  → payment_method_selected → checkout_submit
  → purchase (éxito) | payment_failed (error tipificado)
  + checkout_error (backend) + meta_capi_error (tracking)
```

## Detalles técnicos
- Sin PII en los eventos de error: solo `error_type`, mensaje sanitizado, método, monto, moneda, nº items, `order_id` si existe.
- Reintentos: sufijo de intento en `event_id` para no colapsar reintentos del usuario.
- Sin cambios en lógica de negocio ni en UI: solo instrumentación.
- Todo en español-neutral para nombres de eventos: se mantienen en inglés snake_case (convención PostHog) con propiedades descriptivas.
