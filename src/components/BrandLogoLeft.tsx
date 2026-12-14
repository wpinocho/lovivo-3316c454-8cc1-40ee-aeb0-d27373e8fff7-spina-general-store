import { useState } from 'react';

export const BrandLogoLeft = () => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <a href="/" aria-label="Spina - Inicio" className="ml-2 flex items-center">
      {logoFailed ? (
        <span className="text-2xl font-bold tracking-tight">
          Spina<span className="text-accent">.</span>
        </span>
      ) : (
        <img
          src="/logo.png"
          alt="Spina"
          className="h-8 w-auto object-contain"
          onError={() => setLogoFailed(true)}
        />
      )}
    </a>
  );
};