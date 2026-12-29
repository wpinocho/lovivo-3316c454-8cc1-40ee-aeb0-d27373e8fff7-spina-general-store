import type { ProductLanding } from "@/data/landings"
import { cn } from "@/lib/utils"

/**
 * EDITABLE UI - Tarjetas de paquete (1, 2 o 3 piezas) en la PDP.
 * Solo presentación: los precios salen de las variantes del producto y los
 * textos de src/data/landings.ts.
 */

interface PackVariant {
  price: number
  options?: Record<string, string>
}

interface PackPickerProps {
  packs: NonNullable<ProductLanding["packs"]>
  variants?: PackVariant[] | null
  selected?: string
  onSelect: (value: string) => void
  formatMoney: (amount: number) => string
}

export const PackPicker = ({ packs, variants, selected, onSelect, formatMoney }: PackPickerProps) => {
  // Ahorro real: contra comprar las mismas piezas sueltas a su precio de hoy
  const single = Object.entries(packs.items).find(([, item]) => item.units === 1)?.[0]
  const unitPrice = variants?.find((v) => v.options?.[packs.option] === single)?.price

  return (
  <fieldset className="space-y-3">
    <legend className="text-sm font-medium uppercase tracking-wider mb-3">{packs.title}</legend>
    {Object.entries(packs.items).map(([value, item]) => {
      const variant = variants?.find((v) => v.options?.[packs.option] === value)
      if (!variant) return null
      const isSelected = selected === value
      const separate = unitPrice ? unitPrice * item.units : 0
      const saving = separate - variant.price
      return (
        <label
          key={value}
          className={cn(
            "relative flex items-center gap-3 rounded-xl border-2 p-3 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2",
            isSelected ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"
          )}
        >
          <input
            type="radio"
            name="paquete"
            value={value}
            checked={isSelected}
            onChange={() => onSelect(value)}
            className="sr-only"
          />
          {item.badge && (
            <span className="absolute -top-2.5 right-3 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
              {item.badge}
            </span>
          )}
          {item.image && (
            <img src={item.thumb ?? item.image} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-muted object-cover" />
          )}
          <span className="min-w-0 flex-1 space-y-0.5">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-montserrat font-bold">{value}</span>
              {saving > 0 && (
                <span className="rounded-md bg-accent/10 px-1.5 py-0.5 text-xs font-bold text-accent">
                  Ahorras {formatMoney(saving)}
                </span>
              )}
            </span>
            {item.note && <span className="block text-xs text-muted-foreground">{item.note}</span>}
          </span>
          <span className="shrink-0 text-right leading-tight">
            <span className="block text-lg font-bold">{formatMoney(variant.price)}</span>
            {saving > 0 && (
              <span className="block text-xs text-muted-foreground line-through">{formatMoney(separate)}</span>
            )}
            {item.units > 1 && (
              <span className="block text-xs text-muted-foreground">
                {formatMoney(Math.round(variant.price / item.units))} por {packs.unit}
              </span>
            )}
          </span>
        </label>
      )
    })}
    {unitPrice && (
      <p className="text-xs text-muted-foreground">
        El ahorro es contra comprar los {packs.unit}s por separado.
      </p>
    )}
  </fieldset>
  )
}
