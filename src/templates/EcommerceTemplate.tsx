import { ReactNode } from 'react'
import { PageTemplate } from './PageTemplate'
import { BrandLogoLeft } from '@/components/BrandLogoLeft'
import { SocialLinks } from '@/components/SocialLinks'
import { FloatingCart } from '@/components/FloatingCart'
import { ProfileMenu } from '@/components/ProfileMenu'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Menu, ShoppingCart } from 'lucide-react'
import { useCartUISafe } from '@/components/CartProvider'
import { useCart } from '@/contexts/CartContext'
import { useCollections } from '@/hooks/useCollections'
import { Input } from '@/components/ui/input'
import { ScrollLink } from '@/components/ScrollLink'
import { STORE_INFO } from '@/data/storeInfo'
import { scrollToSection, scrollToTop } from '@/components/landing/pdpNavigation'

/**
 * EDITABLE TEMPLATE - EcommerceTemplate
 * 
 * Template específico para páginas de ecommerce con header, footer y cart.
 * El agente IA puede modificar completamente el diseño, colores, layout.
 *
 * REGLA DE LAS PÁGINAS DE PRODUCTO (pedida por Julian): el visitante no sale de
 * la página. Toda PDP pasa `sections` (getLandingNav en src/data/landings.ts) y con eso:
 * - el menú son las secciones de ESA página, sin "Productos" ni "Colecciones";
 * - el logo de arriba y el del pie suben al inicio, no mandan a la portada;
 * - legales, rastreo y pedidos abren en otra pestaña (también en el carrito).
 * El carrito y el pago regresan al producto con `useReturnPath`.
 */

interface EcommerceTemplateProps {
  children: ReactNode
  pageTitle?: string
  showCart?: boolean
  className?: string
  headerClassName?: string
  footerClassName?: string
  layout?: 'default' | 'full-width' | 'centered'
  hideFloatingCartOnMobile?: boolean
  /** Solo en páginas de producto: opciones del menú. [] = página de producto sin secciones. */
  sections?: { id: string; label: string }[]
  /** Carrito: a dónde regresa el logo. Con esto tampoco sale el menú de la tienda. */
  returnTo?: string
}

export const EcommerceTemplate = ({
  children,
  pageTitle,
  showCart = true,
  className,
  headerClassName,
  footerClassName,
  layout = 'default',
  hideFloatingCartOnMobile = false,
  sections,
  returnTo
}: EcommerceTemplateProps) => {
  const cartUI = useCartUISafe()
  const openCart = cartUI?.openCart ?? (() => {})
  const { getTotalItems } = useCart()
  const totalItems = getTotalItems()
  const { hasCollections, loading: loadingCollections } = useCollections()

  const isProductPage = sections !== undefined
  const logoProps = isProductPage ? { onStay: scrollToTop } : { to: returnTo }
  // Página de producto y carrito: legales, rastreo y pedidos no se llevan al visitante.
  const keepVisitor = isProductPage || returnTo !== undefined
  const newTab = keepVisitor ? { target: '_blank', rel: 'noopener' } : {}

  const header = (
    <div className={`py-3 border-b border-border/60 bg-background/90 backdrop-blur ${headerClassName ?? ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <BrandLogoLeft {...logoProps} />

          {/* Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isProductPage ? (
              sections.length > 0 && (
                <nav aria-label="Secciones de esta página" className="flex space-x-5 lg:space-x-8">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault()
                        scrollToSection(section.id)
                      }}
                      className="whitespace-nowrap text-sm lg:text-base text-foreground/70 hover:text-foreground transition-colors"
                    >
                      {section.label}
                    </a>
                  ))}
                </nav>
              )
            ) : !returnTo && (
            <nav className="flex space-x-6">
              {!loadingCollections && hasCollections && (
                <ScrollLink 
                  to="/#collections" 
                  className="text-foreground/70 hover:text-foreground transition-colors"
                >
                  Colecciones
                </ScrollLink>
              )}
              <ScrollLink 
                to="/#products" 
                className="text-foreground/70 hover:text-foreground transition-colors"
              >
                Productos
              </ScrollLink>
            </nav>
            )}
          </div>

          {/* Profile & Cart */}
          <div className="flex items-center space-x-2">
            <ProfileMenu newTab={keepVisitor} />
            
            {showCart && (
              <Button
                variant="ghost"
                size="icon"
                onClick={openCart}
                className="relative"
                aria-label="Ver carrito"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </Button>
            )}

            {/* Celular: las mismas secciones en un botón, para no quitarle espacio a la primera pantalla */}
            {isProductPage && sections.length > 0 && (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden" aria-label="Secciones de esta página">
                    <Menu className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {sections.map((section) => (
                    <DropdownMenuItem key={section.id} className="py-3 text-base" onSelect={() => scrollToSection(section.id)}>
                      {section.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Page Title */}
        {pageTitle && (
          <div className="mt-6">
            <h1 className="text-3xl font-bold text-foreground">
              {pageTitle}
            </h1>
          </div>
        )}
      </div>
    </div>
  )

  const footer = (
    <div className={`bg-primary text-primary-foreground py-12 ${footerClassName ?? ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <BrandLogoLeft variant="light" {...logoProps} />
            <p className="mt-4 text-primary-foreground/70 max-w-xs">
              {STORE_INFO.footerTagline}
            </p>
          </div>

          {/* Ayuda */}
          <div>
            <h3 className="font-semibold mb-4">Ayuda</h3>
            <div className="space-y-2">
              <Link
                to="/orders/track"
                {...newTab}
                className="block text-primary-foreground/70 hover:text-primary-foreground transition-colors"
              >
                Rastrear mi pedido
              </Link>
              <a
                href={`mailto:${STORE_INFO.contactEmail}`}
                className="block text-primary-foreground/70 hover:text-primary-foreground transition-colors"
              >
                {STORE_INFO.contactEmail}
              </a>
              {STORE_INFO.whatsapp && (
                <a
                  href={`https://wa.me/${STORE_INFO.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Legal + redes */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <div className="space-y-2 mb-6">
              <Link
                to="/terminos-y-condiciones"
                {...newTab}
                className="block text-primary-foreground/70 hover:text-primary-foreground transition-colors"
              >
                Términos y condiciones
              </Link>
              <Link
                to="/aviso-de-privacidad"
                {...newTab}
                className="block text-primary-foreground/70 hover:text-primary-foreground transition-colors"
              >
                Aviso de privacidad
              </Link>
            </div>
            <SocialLinks />
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-primary-foreground/15 text-center text-sm text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} {STORE_INFO.brand}. Operado por {STORE_INFO.legalName}.</p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <PageTemplate 
        header={header}
        footer={footer}
        className={className}
        layout={layout}
      >
        {children}
      </PageTemplate>
      
      {/* En la página de producto ya está el carrito del menú, y este taparía "Agregar al carrito" */}
      {showCart && !isProductPage && <FloatingCart hideOnMobile={hideFloatingCartOnMobile} />}
    </>
  )
}