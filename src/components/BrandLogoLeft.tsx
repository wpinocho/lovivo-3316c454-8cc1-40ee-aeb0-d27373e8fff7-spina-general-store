import { useState } from 'react';

interface BrandLogoLeftProps {
  /** "dark" = logo charcoal para fondos claros; "light" = logo blanco para fondos oscuros. */
  variant?: 'dark' | 'light';
  className?: string;
  /** A dónde manda. Por defecto la portada; el carrito y el pago regresan al producto. */
  to?: string;
  /** En las páginas de producto no manda a ningún lado: sube al inicio de la página. */
  onStay?: () => void;
}

export const BrandLogoLeft = ({ variant = 'dark', className = '', to = '/', onStay }: BrandLogoLeftProps) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const src = variant === 'light' ? '/logo-white.svg' : '/logo.svg';

  return (
    <a
      href={onStay ? '#' : to}
      onClick={onStay && ((e) => { e.preventDefault(); onStay(); })}
      aria-label={onStay ? 'Spina - Volver arriba' : to === '/' ? 'Spina - Inicio' : 'Spina - Volver al producto'}
      className={`flex items-center ${className}`}
    >
      {logoFailed ? (
        <span className="font-montserrat text-2xl font-extrabold tracking-tight">
          spin<span className="text-accent">a</span>
        </span>
      ) : (
        <img
          src={src}
          alt="Spina"
          className="h-7 md:h-8 w-auto object-contain"
          onError={() => setLogoFailed(true)}
        />
      )}
    </a>
  );
};
