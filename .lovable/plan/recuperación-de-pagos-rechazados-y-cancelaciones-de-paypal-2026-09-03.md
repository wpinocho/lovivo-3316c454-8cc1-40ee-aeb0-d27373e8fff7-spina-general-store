# Recuperación de pagos rechazados y cancelaciones de PayPal

## Cómo está hoy (verificado en el código)

- `StripePayment.tsx` maneja ~12 ramas de error. **Todas** terminan igual: un `toast` destructivo efímero (3-5 s) con el mensaje crudo de Stripe (`result.error.message`, `submitError.message`), más `trackPaymentFailed` a PostHog. No queda ningún rastro en pantalla.
- No existe ningún banner persistente de "pago rechazado" en `CheckoutUI.tsx`. El único banner es `shippingError` (cobertura de envío).
- No hay traducción ni mapeo de códigos de Stripe (`card_declined`, `insufficient_funds`, `expired_card`, `incorrect_cvc`, `processing_error`) a mensajes accionables en español.
- Tras un fallo no se sugiere ninguna alternativa (otra tarjeta, PayPal, OXXO/SPEI, Link), aunque esos métodos ya están montados.
- `PaypalExpressButton.tsx` **no tiene `onCancel` ni `onError`**: si el usuario cierra la ventana de PayPal no pasa nada visible; si el SDK falla tampoco. Sólo `paypal-capture-order` tiene manejo de error (toast).
- Lo que sí está bien: el carrito y los datos del cliente **no se borran** en fallo (`clearCart()` solo corre en éxito), y el `checkout_token` persiste, así que el estado ya sobrevive. El problema es de comunicación y de guiar al usuario de vuelta al pago.

Comparado con Shopify: Shopify muestra un error **inline y persistente** junto al campo de pago, con mensaje humanizado por código de rechazo, hace scroll automático al bloque de pago, y mantiene visibles los métodos alternativos. Ahí es donde estamos por debajo.

## Cambios propuestos

### 1. Mapa de errores humanizados (`src/lib/payment-errors.ts`, nuevo)
Función `describePaymentError(code, message, type)` que devuelve `{ title, description, suggestAlternatives: boolean }` en español para los códigos frecuentes:

- `card_declined` / `generic_decline` → "Tu banco rechazó el cargo. Prueba con otra tarjeta o con otro método de pago."
- `insufficient_funds` → "Fondos insuficientes en la tarjeta."
- `expired_card`, `incorrect_cvc`, `incorrect_number`, `invalid_expiry_*` → mensaje específico del campo a corregir.
- `authentication_required` / 3DS fallido → "No se completó la verificación con tu banco."
- `processing_error` / red / timeout → "Hubo un problema temporal, intenta de nuevo."
- Fallback: mensaje de Stripe si es legible, si no genérico.

Sin PII, mismo mensaje que ya se envía a PostHog.

### 2. Banner persistente de pago rechazado (`StripePayment.tsx`)
Nuevo estado `paymentError` (título + descripción + código). Se setea en todas las ramas de fallo que hoy solo hacen toast, y se limpia al reintentar o al cambiar de método.

Se renderiza **arriba del PaymentElement**, con el estilo del banner de `shippingError` (borde/fondo `destructive`), con el copy pedido:

> **No pudimos completar tu pago**
> {motivo específico}. Tus datos y tu carrito siguen guardados. Prueba con otra tarjeta o paga con PayPal, Link, OXXO o SPEI.

La lista de alternativas se arma dinámicamente con lo que realmente está habilitado en la tienda (PayPal solo si `paypalEnabled`, OXXO/SPEI según configuración), para no ofrecer algo inexistente.

Los toasts destructivos de esas ramas se retiran (queda el banner, que no desaparece) — salvo errores no relacionados con el pago (envío, teléfono faltante), que siguen igual.

### 3. Scroll y foco al bloque de pago
`id="checkout-payment"` en el contenedor de pago. Al setear `paymentError`, `scrollIntoView({ behavior:'smooth', block:'center' })` para que en móvil el usuario vea el error y los métodos alternativos sin buscar.

### 4. PayPal: cancelación y error (`PaypalExpressButton.tsx`)
- `onCancel`: NO tratarlo como error. Se limpia cualquier estado de carga, se hace scroll al bloque de pago y se muestra un aviso neutral (no destructivo): "Cancelaste el pago con PayPal. Tu carrito y tus datos siguen aquí — puedes pagar con tarjeta o volver a intentar." Se emite `payment_cancelled` (`payment_method: 'paypal'`) a PostHog.
- `onError`: banner de fallo con el mismo componente del punto 2 + `trackPaymentFailed` con `error_type: 'paypal_sdk'`.
- La dirección, teléfono y carrito ya persisten (no se toca `clearCart`), así que sólo falta devolver al usuario visualmente a la sección de pagos.

### 5. Evento de recuperación en PostHog
Además de `payment_failed` (ya existe), emitir `payment_retry` cuando el usuario reintenta tras un fallo, con `previous_error_code`, `previous_method`, `new_method` y número de intento. Esto permite medir la tasa real de recuperación tras rechazo, que hoy no se puede calcular.

## Detalles técnicos

- Archivos tocados: nuevo `src/lib/payment-errors.ts`; `src/components/StripePayment.tsx` (estado + banner + scroll + limpieza de toasts redundantes); `src/components/PaypalExpressButton.tsx` (`onCancel`/`onError`); `src/lib/tracking-utils.ts` (`trackPaymentCancelled`, `trackPaymentRetry`).
- Sin cambios en lógica de negocio: no se toca creación de orden, montos, price rules, ni el flujo de confirmación.
- Sin PII en eventos: sólo código, método, monto, moneda, intento.
- Copy en español neutro, tokens semánticos de `index.css` (nada de colores hardcodeados).
