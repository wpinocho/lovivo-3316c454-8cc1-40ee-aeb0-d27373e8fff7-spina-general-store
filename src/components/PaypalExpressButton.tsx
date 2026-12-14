import { useState } from "react"
import { PayPalProvider, PayPalOneTimePaymentButton } from "@paypal/react-paypal-js/sdk-v6"
import { useNavigate } from "react-router-dom"
import { callEdge } from "@/lib/edge"
import { STORE_ID } from "@/lib/config"
import { useSettings } from "@/contexts/SettingsContext"
import { useCart } from "@/contexts/CartContext"
import { useToast } from "@/hooks/use-toast"
import { trackCheckoutSubmit, trackPaymentFailed, trackPaymentCancelled } from "@/lib/tracking-utils"
import { describePaymentError } from "@/lib/payment-errors"
import { PaymentErrorBanner, type PaymentBannerContent } from "@/components/PaymentErrorBanner"

interface PaypalExpressButtonProps {
  /** Order amount in major units (e.g. 49.00, NOT cents). */
  amount: number
  /** ISO currency code, uppercase (e.g. "USD", "MXN"). */
  currency: string
  checkoutToken?: string | null
  items?: any[]
  shipping?: any
  disabled?: boolean
  /** Optional hook called BEFORE createOrder. */
  onBeforeCreate?: () => Promise<void> | void
}

/**
 * Renders the PayPal Express button — ONLY if the store has an active
 * PayPal account connected in the Lovivo dashboard. Uses PayPal JS SDK v6.
 */
export function PaypalExpressButton({
  amount,
  currency,
  checkoutToken,
  items,
  shipping,
  disabled,
  onBeforeCreate,
}: PaypalExpressButtonProps) {
  const { paypalEnabled, paypalClientId, paypalEnvironment } = useSettings()
  const { clearCart } = useCart()
  const { toast } = useToast()
  const navigate = useNavigate()
  // Banner persistente (rechazo / cancelación) — el toast se pierde antes de leerse.
  const [banner, setBanner] = useState<PaymentBannerContent | null>(null)

  const upperCurrency = (currency || "USD").toUpperCase()

  /** Devuelve el foco a la sección de pago para que el usuario reintente. */
  const scrollToPayment = () => {
    try {
      document.getElementById('checkout-payment')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } catch {}
  }

  const showFailure = (errorType: 'paypal_create' | 'paypal_capture' | 'paypal_sdk', message?: string) => {
    const info = describePaymentError(null, message, errorType)
    setBanner({
      tone: 'error',
      title: info.title,
      description: `${info.description} Tus datos y tu carrito siguen guardados. Puedes intentar de nuevo o pagar con tarjeta.`,
    })
    scrollToPayment()
  }

  if (!paypalEnabled || !paypalClientId || !checkoutToken) {
    return null
  }

  // v6 expects `production` not `live`
  const sdkEnvironment: "sandbox" | "production" =
    paypalEnvironment === "sandbox" ? "sandbox" : "production"

  return (
    <div
      className="paypal-express-wrapper w-full space-y-3"
      style={{
        // Force the underlying <paypal-button> web component to match the
        // Stripe ExpressCheckout button height (44px) and full width.
        ['--paypal-button-height' as any]: '44px',
      }}
    >
      {banner && <PaymentErrorBanner {...banner} onDismiss={() => setBanner(null)} />}

      <style>{`
        .paypal-express-wrapper paypal-button,
        .paypal-express-wrapper > div { width: 100% !important; }
        .paypal-express-wrapper paypal-button { height: 44px !important; min-height: 44px !important; display: block; }
      `}</style>
      <PayPalProvider
        clientId={paypalClientId}
        environment={sdkEnvironment}
        components={["paypal-payments"]}
        pageType="checkout"
      >

        <PayPalOneTimePaymentButton
          createOrder={async () => {
            try {
              setBanner(null)
              if (onBeforeCreate) await onBeforeCreate()
              trackCheckoutSubmit({
                payment_method: 'paypal',
                value: amount,
                currency: upperCurrency,
                num_items: items?.length,
              })
              const res = await callEdge("paypal-create-order", {
                store_id: STORE_ID,
                checkout_token: checkoutToken,
                amount,
                currency: upperCurrency,
                items,
                shipping,
              })
              const id = res?.id || res?.order_id
              if (!id) throw new Error("PayPal: no se recibió order id")
              return { orderId: id }
            } catch (err: any) {
              trackPaymentFailed({
                payment_method: 'paypal',
                value: amount,
                currency: upperCurrency,
                error_type: 'paypal_create',
                error_message: err?.message,
              })
              showFailure('paypal_create', err?.message)
              throw err
            }
          }}
          onApprove={async (data: any) => {
            const paypalOrderId = data?.orderID || data?.orderId
            try {
              const res = await callEdge("paypal-capture-order", {
                store_id: STORE_ID,
                paypal_order_id: paypalOrderId,
                checkout_token: checkoutToken,
              })
              if (res?.status && res.status !== "COMPLETED") {
                throw new Error(`PayPal status: ${res.status}`)
              }
              const order = res?.order
              try {
                if (order) localStorage.setItem("completed_order", JSON.stringify(order))
              } catch {}
              clearCart()
              const finalId = order?.id || res?.order_id || paypalOrderId
              navigate(`/gracias/${finalId}`)
              toast({
                title: "¡Pago exitoso!",
                description: "Tu compra con PayPal fue procesada correctamente.",
              })
            } catch (err: any) {
              console.error("PayPal capture error:", err)
              trackPaymentFailed({
                payment_method: 'paypal',
                value: amount,
                currency: upperCurrency,
                error_type: 'paypal_capture',
                error_message: err?.message,
              })
              showFailure('paypal_capture', err?.message)
            }
          }}
          onCancel={() => {
            // El usuario cerró la ventana de PayPal: NO es un fallo.
            // Se conservan carrito, dirección y teléfono; solo lo regresamos a pagos.
            trackPaymentCancelled({
              payment_method: 'paypal',
              value: amount,
              currency: upperCurrency,
              num_items: items?.length,
              reason: 'paypal_window_closed',
            })
            setBanner({
              tone: 'notice',
              title: 'Cancelaste el pago con PayPal',
              description: 'Tu carrito y tus datos siguen aquí — puedes pagar con tarjeta o volver a intentar con PayPal.',
            })
            scrollToPayment()
          }}
          onError={(err: any) => {
            console.error("PayPal SDK error:", err)
            trackPaymentFailed({
              payment_method: 'paypal',
              value: amount,
              currency: upperCurrency,
              error_type: 'paypal_sdk',
              error_message: err?.message || String(err?.name || 'paypal_sdk_error'),
            })
            showFailure('paypal_sdk', err?.message)
          }}
        />

      </PayPalProvider>
    </div>
  )
}

export default PaypalExpressButton
