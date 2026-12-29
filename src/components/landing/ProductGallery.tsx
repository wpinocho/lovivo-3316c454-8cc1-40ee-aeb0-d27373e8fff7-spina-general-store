import { useEffect, useRef, useState } from "react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import type { LandingPhoto } from "@/data/landings"
import { cn } from "@/lib/utils"

/**
 * EDITABLE UI - Galería de la PDP (celular y escritorio).
 * Cuadrada y con miniaturas a la vista, para que el precio alcance a salir
 * en la primera pantalla del celular. `focus` mueve la galería a una foto
 * (por ejemplo, la del paquete que se acaba de elegir).
 */

interface ProductGalleryProps {
  images: LandingPhoto[]
  /** "cover" para fotos hechas para la página; "contain" para fotos de catálogo. */
  fit?: "cover" | "contain"
  badge?: string
  focus?: { index: number; key: number } | null
}

/** Debe coincidir con el preload que pone productPages() en vite.config.ts (HERO_SIZES). */
// En celular la foto ocupa todo el ancho, pero se declara 60vw para que baje la de 800 px:
// la de 1200 le quita ancho de banda al precio y al botón de compra.
const SIZES = "(min-width: 1024px) 55vw, 60vw"

export const ProductGallery = ({ images, fit = "contain", badge, focus }: ProductGalleryProps) => {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const strip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!api) return
    const sync = () => setCurrent(api.selectedScrollSnap())
    sync()
    api.on("select", sync)
    api.on("reInit", sync)
    return () => {
      api.off("select", sync)
      api.off("reInit", sync)
    }
  }, [api])

  useEffect(() => {
    if (focus) api?.scrollTo(focus.index)
  }, [api, focus])

  // Mantiene a la vista la miniatura activa sin mover la página
  useEffect(() => {
    const el = strip.current
    const thumb = el?.children[current] as HTMLElement | undefined
    if (!el || !thumb) return
    el.scrollTo({ left: thumb.offsetLeft - (el.clientWidth - thumb.clientWidth) / 2, behavior: "smooth" })
  }, [current])

  const object = fit === "cover" ? "object-cover" : "object-contain"

  return (
    <div className="space-y-2.5 md:space-y-4 lg:mx-auto lg:max-w-[calc(100vh-15rem)]">
      <div className="relative -mx-4 -mt-6 sm:mx-0 sm:mt-0">
        <Carousel setApi={setApi} aria-label="Fotos del producto">
          <CarouselContent className="ml-0">
            {images.map((image, i) => (
              <CarouselItem key={image.src} className="pl-0">
                <div className="aspect-square overflow-hidden bg-muted/30 sm:rounded-2xl">
                  <img
                    src={image.src}
                    alt={image.alt}
                    srcSet={image.small ? `${image.small} 800w, ${image.src} 1200w` : undefined}
                    sizes={image.small ? SIZES : undefined}
                    loading={i < 2 ? "eager" : "lazy"}
                    // La primera foto es lo que más pesa en la primera pantalla: va antes que todo
                    {...{ fetchpriority: i === 0 ? "high" : "low" }}
                    decoding={i === 0 ? "sync" : "async"}
                    className={cn("h-full w-full", object)}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">
            {badge}
          </span>
        )}
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-foreground/60 px-2.5 py-1 text-xs font-medium text-background md:hidden" aria-hidden="true">
            {current + 1}/{images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div ref={strip} className="relative flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-3">
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`Ver foto ${i + 1} de ${images.length}`}
              aria-current={i === current}
              className={cn(
                "h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 bg-muted/30 transition-colors md:h-20 md:w-20",
                i === current ? "border-accent" : "border-transparent hover:border-accent/40"
              )}
            >
              <img src={image.thumb ?? image.src} alt="" decoding="async" className={cn("h-full w-full", object)} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
