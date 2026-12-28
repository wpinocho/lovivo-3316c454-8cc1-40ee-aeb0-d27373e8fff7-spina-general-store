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

export const PackPicker = ({ packs, variants, selected, onSelect, formatMoney }: PackPickerProps) => (
  <fieldset className="space-y-3">
    <legend className="text-sm font-medium uppercase tracking-wider mb-3">{packs.title}</legend>
    {Object.entries(packs.items).map(([value, item]) => {
      const variant = variants?.find((v) => v.options?.[packs.option] === value)
      if (!variant) return null
      const isSelected = selected === value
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
            <img src={item.image} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-muted object-cover" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block font-montserrat font-bold">{value}</span>
            {item.note && <span className="block text-xs text-muted-foreground">{item.note}</span>}
          </span>
          <span className="text-right shrink-0">
            <span className="block font-semibold">{formatMoney(variant.price)}</span>
            {item.units > 1 && (
              <span className="block text-xs text-muted-foreground">
                {formatMoney(Math.round(variant.price / item.units))} por {packs.unit}
              </span>
            )}
          </span>
        </label>
      )
    })}
  </fieldset>
)
