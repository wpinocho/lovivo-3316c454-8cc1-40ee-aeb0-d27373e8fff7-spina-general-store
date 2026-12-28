import {
  Check,
  X,
  Sparkles,
  Heart,
  Moon,
  Sun,
  Zap,
  ShieldCheck,
  Clock,
  Leaf,
  Hand,
  Thermometer,
  Feather,
  Smile,
  Truck,
  Scissors,
  RotateCcw,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { LandingIcon, ProductLanding } from "@/data/landings"

/**
 * EDITABLE UI - Secciones de landing debajo de la PDP.
 * Solo presentación: recibe el contenido de src/data/landings.ts.
 */

const ICONS: Record<LandingIcon, LucideIcon> = {
  check: Check,
  sparkles: Sparkles,
  heart: Heart,
  moon: Moon,
  sun: Sun,
  zap: Zap,
  shield: ShieldCheck,
  clock: Clock,
  leaf: Leaf,
  hand: Hand,
  thermometer: Thermometer,
  feather: Feather,
  smile: Smile,
  truck: Truck,
  scissors: Scissors,
  rotate: RotateCcw,
}

interface LandingSectionsProps {
  landing: ProductLanding
  productTitle: string
  image?: string
  priceLabel?: string
  onBuy?: () => void
  canBuy?: boolean
}

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-montserrat text-2xl md:text-4xl font-bold tracking-tight text-center text-balance">
    {children}
  </h2>
)

const Cell = ({ value, highlight }: { value: boolean | string; highlight?: boolean }) => {
  if (value === true)
    return (
      <span className={highlight ? "inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-accent-foreground" : "inline-flex h-7 w-7 items-center justify-center rounded-full bg-muted text-foreground/60"}>
        <Check className="h-4 w-4" />
      </span>
    )
  if (value === false)
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-muted text-foreground/40">
        <X className="h-4 w-4" />
      </span>
    )
  return <span className={highlight ? "font-semibold text-foreground" : "text-muted-foreground"}>{value}</span>
}

export const LandingSections = ({
  landing,
  productTitle,
  image,
  priceLabel,
  onBuy,
  canBuy = true,
}: LandingSectionsProps) => {
  return (
    <div className="mt-16 md:mt-24 space-y-0">
      {/* Problema → solución */}
      {landing.problem && (
        <section className="py-14 md:py-20 border-t border-border/60">
          <div className={landing.problem.image ? "grid md:grid-cols-2 gap-10 items-center" : "max-w-2xl mx-auto text-center"}>
            {landing.problem.image && (
              <img
                src={landing.problem.image}
                alt={landing.problem.imageAlt ?? ""}
                loading="lazy"
                className="w-full aspect-square object-cover rounded-2xl bg-muted"
              />
            )}
            <div className="space-y-4">
              <h2 className="font-montserrat text-2xl md:text-4xl font-bold tracking-tight text-balance">
                {landing.problem.title}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                {landing.problem.text}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Zonas de uso */}
      {landing.zones && landing.zones.items.length > 0 && (
        <section className="pb-14 md:pb-20">
          <div className={landing.zones.image ? "grid md:grid-cols-2 gap-8 md:gap-10 items-center" : "max-w-2xl mx-auto"}>
            {landing.zones.image && (
              <img
                src={landing.zones.image}
                alt={landing.zones.imageAlt ?? ""}
                loading="lazy"
                className="w-full aspect-square object-cover rounded-2xl bg-muted md:order-2"
              />
            )}
            <div className="space-y-5">
              <h2 className="font-montserrat text-2xl md:text-4xl font-bold tracking-tight text-balance">
                {landing.zones.title}
              </h2>
              {landing.zones.text && (
                <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{landing.zones.text}</p>
              )}
              <ul className="divide-y divide-border/60 border-y border-border/60">
                {landing.zones.items.map((zone, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-4 py-3.5">
                    <span className="font-montserrat font-bold text-sm md:text-base">{zone.title}</span>
                    <span className="text-sm text-muted-foreground text-right">{zone.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Beneficios */}
      {landing.benefits && landing.benefits.items.length > 0 && (
        <section className="py-14 md:py-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 bg-secondary/70">
          <div className="max-w-6xl mx-auto space-y-10">
            {landing.benefits.title && <SectionTitle>{landing.benefits.title}</SectionTitle>}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
              {landing.benefits.items.map((item, i) => {
                const Icon = ICONS[item.icon] ?? Check
                return (
                  <div key={i} className="rounded-2xl bg-card p-4 md:p-6 shadow-sm border border-border/50 space-y-3">
                    <span className="inline-flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <Icon className="h-5 w-5 md:h-6 md:w-6" />
                    </span>
                    <h3 className="font-montserrat font-bold text-sm md:text-base leading-snug">{item.title}</h3>
                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">{item.text}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Pasos */}
      {landing.steps && landing.steps.items.length > 0 && (
        <section className="py-14 md:py-20">
          <div className="max-w-5xl mx-auto space-y-10">
            {landing.steps.title && <SectionTitle>{landing.steps.title}</SectionTitle>}
            <ol className="grid gap-6 md:grid-cols-3">
              {landing.steps.items.map((step, i) => (
                <li
                  key={i}
                  className={
                    step.image
                      ? "grid grid-cols-[7.5rem_1fr] items-center gap-4 md:block md:space-y-3 md:text-center"
                      : "text-center space-y-3"
                  }
                >
                  {step.image ? (
                    <img src={step.image} alt={step.imageAlt ?? ""} loading="lazy" className="w-full aspect-square object-cover rounded-2xl bg-muted" />
                  ) : null}
                  <div className="space-y-2 md:space-y-3">
                    <span className={`flex h-8 w-8 md:h-10 md:w-10 md:mx-auto items-center justify-center rounded-full bg-primary text-primary-foreground font-montserrat font-bold ${step.image ? "" : "mx-auto"}`}>
                      {i + 1}
                    </span>
                    <h3 className="font-montserrat font-bold text-lg">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed max-w-xs md:mx-auto">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Comparación */}
      {landing.comparison && landing.comparison.rows.length > 0 && (
        <section className="py-14 md:py-20 border-t border-border/60">
          <div className="max-w-2xl mx-auto space-y-8">
            {landing.comparison.title && <SectionTitle>{landing.comparison.title}</SectionTitle>}
            <div className="rounded-2xl border border-border overflow-hidden bg-card">
              <div className="grid grid-cols-[1.4fr_1fr_1fr] text-xs md:text-sm font-semibold">
                <div className="p-3 md:p-4" />
                <div className="p-3 md:p-4 text-center bg-accent/10 text-accent font-montserrat">{landing.comparison.ours}</div>
                <div className="p-3 md:p-4 text-center text-muted-foreground">{landing.comparison.theirs}</div>
              </div>
              {landing.comparison.rows.map((row, i) => (
                <div key={i} className="grid grid-cols-[1.4fr_1fr_1fr] items-center border-t border-border/60 text-sm">
                  <div className="p-3 md:p-4">{row.label}</div>
                  <div className="p-3 md:p-4 text-center bg-accent/5"><Cell value={row.ours} highlight /></div>
                  <div className="p-3 md:p-4 text-center"><Cell value={row.theirs} /></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Garantía */}
      {landing.guarantee && (
        <section className="py-10 md:py-14">
          <div className="max-w-3xl mx-auto rounded-2xl bg-primary text-primary-foreground p-6 md:p-10 flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
            <ShieldCheck className="h-12 w-12 shrink-0 text-accent" />
            <div className="space-y-2">
              <h3 className="font-montserrat text-xl md:text-2xl font-bold">{landing.guarantee.title}</h3>
              <p className="text-primary-foreground/75 leading-relaxed">{landing.guarantee.text}</p>
            </div>
          </div>
          {landing.guarantee.terms && landing.guarantee.terms.length > 0 && (
            <details className="max-w-3xl mx-auto mt-4 text-sm text-muted-foreground">
              <summary className="cursor-pointer font-medium text-foreground underline underline-offset-4">
                Cómo funciona la garantía
              </summary>
              <ul className="mt-3 list-disc pl-5 space-y-1.5 leading-relaxed">
                {landing.guarantee.terms.map((term, i) => (
                  <li key={i}>{term}</li>
                ))}
              </ul>
            </details>
          )}
        </section>
      )}

      {/* FAQ */}
      {landing.faq && landing.faq.length > 0 && (
        <section className="py-14 md:py-20 border-t border-border/60">
          <div className="max-w-2xl mx-auto space-y-8">
            <SectionTitle>Preguntas frecuentes</SectionTitle>
            <Accordion type="single" collapsible className="w-full">
              {landing.faq.map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left font-medium">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      {/* CTA final */}
      {onBuy && canBuy && (
        <section className="py-14 md:py-20 border-t border-border/60">
          <div className="max-w-xl mx-auto text-center space-y-5">
            {image && (
              <img src={image} alt={productTitle} loading="lazy" className="mx-auto h-40 w-40 md:h-48 md:w-48 object-contain rounded-2xl bg-muted/40" />
            )}
            <h2 className="font-montserrat text-2xl md:text-3xl font-bold tracking-tight text-balance">{productTitle}</h2>
            {priceLabel && <p className="text-2xl font-semibold">{priceLabel}</p>}
            <Button onClick={onBuy} size="lg" className="w-full md:w-auto md:px-16 h-14 text-base font-semibold rounded-xl bg-accent text-accent-foreground hover:bg-accent/90">
              Comprar ahora
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
