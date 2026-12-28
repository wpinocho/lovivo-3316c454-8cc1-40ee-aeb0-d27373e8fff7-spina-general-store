import { PAYMENT_METHODS } from "@/data/storeInfo"

/** EDITABLE UI - Formas de pago bajo el botón de compra. */
export const PaymentMethods = () => (
  <div className="space-y-2 pt-1 text-center">
    <p className="text-xs text-muted-foreground">Paga como prefieras</p>
    <ul className="flex flex-wrap justify-center gap-1.5">
      {PAYMENT_METHODS.map((method) => (
        <li key={method.name} className="flex h-8 w-[3.2rem] items-center justify-center overflow-hidden rounded-md border border-border bg-card">
          {method.logo ? (
            <img src={method.logo} alt={method.name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs font-bold text-foreground/80">{method.name}</span>
          )}
        </li>
      ))}
    </ul>
  </div>
)
