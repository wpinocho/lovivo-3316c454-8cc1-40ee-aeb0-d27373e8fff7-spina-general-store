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
import { LANDING_NAV, type LandingIcon, type ProductLanding } from "@/data/landings"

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

/** Lleva la sección de orilla a orilla de la pantalla. */
const BLEED = "-mx-4 sm:-mx-6 lg:-mx-8"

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
    <div className="mt-10 md:mt-20 space-y-0">
      {/* Problema, con la foto a todo lo ancho */}
      {landing.problem && (
        <section className={`${BLEED} relative overflow-hidden bg-primary text-primary-foreground`}>
          {landing.problem.image && (
            <>
              <img
                src={landing.problem.image}
                alt={landing.problem.imageAlt ?? ""}
                loading="lazy"
                className="aspect-square w-full object-cover md:absolute md:inset-y-0 md:right-0 md:h-full md:w-1/2"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary from-25% via-primary/60 via-50% to-transparent to-75% md:hidden" />
            </>
          )}
          <div className={landing.problem.image ? "relative -mt-32 px-5 pb-10 md:mt-0 md:w-1/2 md:px-12 md:py-28" : "mx-auto max-w-2xl px-5 py-12 text-center"}>
            <h2 className="font-montserrat text-2xl md:text-4xl font-bold tracking-tight text-balance">
              {landing.problem.title}
            </h2>
            <p className="mt-3 text-base md:text-lg text-primary-foreground/80 leading-relaxed">
              {landing.problem.text}
            </p>
          </div>
        </section>
      )}

      {/* Cómo funciona */}
      {landing.how && (
        <section id={LANDING_NAV.how.id} className={`scroll-mt-14 ${BLEED} px-4 sm:px-6 lg:px-8 py-10 md:py-16 bg-secondary/70`}>
          <div className="mx-auto max-w-5xl grid items-center gap-6 md:grid-cols-2 md:gap-12">
            <div className="space-y-3 md:order-2">
              <h2 className="font-montserrat text-2xl md:text-4xl font-bold tracking-tight text-balance">{landing.how.title}</h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{landing.how.text}</p>
              {landing.how.points && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {landing.how.points.map((point) => (
                    <li key={point} className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-semibold md:text-sm">
                      <Check className="h-3.5 w-3.5 text-accent" strokeWidth={3} />
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {landing.how.image && (
              <img src={landing.how.image} alt={landing.how.imageAlt ?? ""} width={1120} height={725} loading="lazy" className="w-full rounded-2xl" />
            )}
          </div>
        </section>
      )}

      {/* Zonas de uso */}
      {landing.zones && landing.zones.items.length > 0 && (
        <section id={LANDING_NAV.zones.id} className="scroll-mt-14 py-10 md:py-16">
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
        <section className="py-10 md:py-16 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 bg-secondary/70">
          <div className="max-w-6xl mx-auto space-y-6 md:space-y-10">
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

      {/* Datos en grande */}
      {landing.stats && (
        <section className={`${BLEED} bg-accent px-4 sm:px-6 lg:px-8 py-9 md:py-14 text-accent-foreground`}>
          <div className="mx-auto max-w-4xl space-y-5 md:space-y-8">
            {landing.stats.title && <SectionTitle>{landing.stats.title}</SectionTitle>}
            <dl className="grid grid-cols-3 divide-x divide-accent-foreground/25 text-center">
              {landing.stats.items.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end gap-1 px-2 md:px-6">
                  <dt className="text-xs leading-snug text-accent-foreground/85 md:text-base">{stat.label}</dt>
                  <dd className="whitespace-nowrap font-montserrat text-[1.7rem] font-bold leading-tight md:text-5xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Pasos */}
      {landing.steps && landing.steps.items.length > 0 && (
        <section id={LANDING_NAV.steps.id} className="scroll-mt-14 py-10 md:py-16">
          <div className="max-w-5xl mx-auto space-y-6 md:space-y-10">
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
        <section className="py-10 md:py-16 border-t border-border/60">
          <div className="max-w-2xl mx-auto space-y-8">
            {landing.comparison.title && <SectionTitle>{landing.comparison.title}</SectionTitle>}
            <div className="rounded-2xl border border-border overflow-hidden bg-card">
              <div className="grid grid-cols-[1.4fr_1fr_1fr] text-xs md:text-sm font-semibold">
                <div className="p-3 md:p-4" />
                <div className="p-3 md:p-4 text-center bg-accent/10 text-accent font-montserrat">{landing.comparison.ours}</div>
                <div className="p-3 md:p-4 text-center text-muted-foreground">{landing.comparison.theirs}</div>
              </div>
              {landing.comparison.rows.map((row, i) => (
                <div key={i} className="grid grid-cols-[1.4fr_1fr_1fr] border-t border-border/60 text-sm">
                  <div className="self-center p-3 md:p-4">{row.label}</div>
                  <div className="flex items-center justify-center p-3 md:p-4 bg-accent/5"><Cell value={row.ours} highlight /></div>
                  <div className="flex items-center justify-center p-3 md:p-4"><Cell value={row.theirs} /></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Garantía */}
      {landing.guarantee && (
        <section id={LANDING_NAV.guarantee.id} className="scroll-mt-14 py-10 md:py-14">
          <div className={`max-w-4xl mx-auto overflow-hidden rounded-2xl bg-primary text-primary-foreground ${landing.guarantee.image ? "md:grid md:grid-cols-2" : ""}`}>
            {landing.guarantee.image && (
              <img src={landing.guarantee.image} alt={landing.guarantee.imageAlt ?? ""} loading="lazy" className="aspect-[4/3] w-full object-cover object-[50%_35%] md:aspect-auto md:h-full" />
            )}
            <div className="space-y-2 p-6 md:self-center md:p-10">
              <ShieldCheck className="h-9 w-9 text-accent" />
              <h2 className="font-montserrat text-2xl md:text-3xl font-bold">{landing.guarantee.title}</h2>
              <p className="text-primary-foreground/75 leading-relaxed">{landing.guarantee.text}</p>
            </div>
          </div>
          {landing.guarantee.terms && landing.guarantee.terms.length > 0 && (
            <details className="max-w-4xl mx-auto mt-4 text-sm text-muted-foreground">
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
        <section id={LANDING_NAV.faq.id} className="scroll-mt-14 py-10 md:py-16 border-t border-border/60">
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

      {/* Cierre */}
      {onBuy && canBuy && (
        <section className={`${BLEED} relative overflow-hidden bg-primary text-primary-foreground`}>
          {landing.closing?.image && (
            <>
              <img src={landing.closing.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/70 to-primary/20" />
            </>
          )}
          <div className={`relative mx-auto max-w-xl px-5 pb-12 text-center space-y-4 ${landing.closing?.image ? "pt-64 md:pt-72" : "pt-12"}`}>
            {!landing.closing?.image && image && (
              <img src={image} alt={productTitle} loading="lazy" className="mx-auto h-40 w-40 object-contain rounded-2xl" />
            )}
            <h2 className="font-montserrat text-2xl md:text-4xl font-bold tracking-tight text-balance">
              {landing.closing?.title ?? productTitle}
            </h2>
            {priceLabel && <p className="text-lg text-primary-foreground/85">{priceLabel}</p>}
            <Button onClick={onBuy} size="lg" className="w-full md:w-auto md:px-16 h-14 text-base font-semibold rounded-xl bg-accent text-accent-foreground hover:bg-accent/90">
              Comprar ahora
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
