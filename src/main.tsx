import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.tsx'
import './index.css'
import './lib/vite-error-bridge'  // Captura errores de Vite y los envía al parent
import { initExperimentPreview } from './lib/experimentPreview'

// Debe correr ANTES de montar la app para que los hooks lean el override.
initExperimentPreview()


createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
