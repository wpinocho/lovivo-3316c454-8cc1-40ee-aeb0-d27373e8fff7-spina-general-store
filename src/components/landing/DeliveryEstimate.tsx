import { Truck } from "lucide-react"

/**
 * EDITABLE UI - Convierte los días hábiles de entrega del producto
 * (`delivery` en src/data/landings.ts) en fechas concretas para quien compra hoy.
 */

/** Descansos obligatorios en México, como [mes, día]. Los que caen en lunes se calculan aparte. */
const FIXED_HOLIDAYS = ["1-1", "5-1", "9-16", "12-25"]

const isHoliday = (d: Date) => {
  const month = d.getMonth() + 1
  const day = d.getDate()
  if (FIXED_HOLIDAYS.includes(`${month}-${day}`)) return true
  if (d.getDay() !== 1) return false
  // Primer lunes de febrero, tercer lunes de marzo y de noviembre
  return (month === 2 && day <= 7) || ((month === 3 || month === 11) && day >= 15 && day <= 21)
}

const addBusinessDays = (from: Date, days: number) => {
  const d = new Date(from)
  let left = days
  while (left > 0) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6 && !isHoliday(d)) left--
  }
  return d
}

const format = (d: Date) =>
  d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }).replace(",", "")

export const DeliveryEstimate = ({ min, max }: { min: number; max: number }) => {
  // La fecha de hoy en México, aunque el celular esté en otro huso
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Mexico_City" }))
  return (
    <p className="flex items-start gap-2.5 text-sm leading-snug">
      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <span>
        <span className="font-semibold">Envío gratis.</span> Pide hoy y llega entre el {format(addBusinessDays(today, min))} y el{" "}
        {format(addBusinessDays(today, max))}.
      </span>
    </p>
  )
}
