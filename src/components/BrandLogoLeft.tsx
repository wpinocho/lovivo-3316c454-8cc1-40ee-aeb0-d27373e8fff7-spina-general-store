import { useState } from 'react';

interface BrandLogoLeftProps {
  /** "dark" = logo charcoal para fondos claros; "light" = logo blanco para fondos oscuros. */
  variant?: 'dark' | 'light';
  className?: string;
}

export const BrandLogoLeft = ({ variant = 'dark', className = '' }: BrandLogoLeftProps) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const src = variant === 'light' ? '/logo-white.svg' : '/logo.svg';

  return (
    <a href="/" aria-label="Spina - Inicio" className={`flex items-center ${className}`}>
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
