import { AlertTriangle, Info, X } from "lucide-react"

export interface PaymentBannerContent {
  title: string
  description: string
  /** 'error' = pago rechazado/fallido. 'notice' = cancelación del usuario (neutral). */
  tone?: 'error' | 'notice'
}

interface PaymentErrorBannerProps extends PaymentBannerContent {
  onDismiss?: () => void
}

/**
 * Banner persistente de resultado de pago (rechazo o cancelación).
 * Reemplaza a los toasts efímeros: el usuario debe poder leer el motivo
 * y ver los métodos alternativos sin prisa (patrón Shopify).
 */
export function PaymentErrorBanner({ title, description, tone = 'error', onDismiss }: PaymentErrorBannerProps) {
  const isError = tone === 'error'
  const Icon = isError ? AlertTriangle : Info

  return (
    <div
      role="alert"
      aria-live="polite"
      className={
        isError
          ? "bg-destructive/10 border border-destructive/20 rounded-lg p-3 flex items-start gap-2"
          : "bg-muted border border-border rounded-lg p-3 flex items-start gap-2"
      }
    >
      <Icon className={isError ? "h-4 w-4 text-destructive mt-0.5 shrink-0" : "h-4 w-4 text-muted-foreground mt-0.5 shrink-0"} />
      <div className="flex-1 min-w-0">
        <p className={isError ? "text-sm font-medium text-destructive" : "text-sm font-medium text-foreground"}>{title}</p>
        <p className={isError ? "text-sm text-destructive/90 mt-0.5" : "text-sm text-muted-foreground mt-0.5"}>{description}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className={isError ? "text-destructive/70 hover:text-destructive shrink-0" : "text-muted-foreground hover:text-foreground shrink-0"}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export default PaymentErrorBanner
