import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { fileURLToPath } from "url";
import * as fs from "fs";
import { LANDINGS, type LandingPhoto, type ProductLanding } from "./src/data/landings";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ========== PLUGIN PARA EXTRAER RUTAS ==========
// Lee App.tsx durante el build y extrae las rutas automáticamente
// Las inyecta como window.__LOVIVO_ROUTES__ para que routes-bridge.js las envíe al parent
function routeExtractor(): Plugin {
  return {
    name: 'lovivo-route-extractor',
    transformIndexHtml(html) {
      try {
        const appPath = path.resolve(__dirname, 'src/App.tsx');
        const appContent = fs.readFileSync(appPath, 'utf-8');
        
        // Extraer rutas con regex: <Route path="/algo"
        const routeRegex = /<Route\s+path=["']([^"']+)["']/g;
        const routes: Array<{path: string, name: string, isDynamic: boolean}> = [];
        let match;
        
        while ((match = routeRegex.exec(appContent)) !== null) {
          const routePath = match[1];
          if (routePath !== '*') { // Ignorar catch-all
            routes.push({
              path: routePath,
              name: generateRouteName(routePath),
              isDynamic: routePath.includes(':')
            });
          }
        }
        
        // Inyectar rutas como variable global en el HTML
        const script = `<script>window.__LOVIVO_ROUTES__=${JSON.stringify(routes)};</script>`;
        return html.replace('</head>', `${script}</head>`);
      } catch (e) {
        console.warn('[Route Extractor] Could not parse routes:', e);
        return html;
      }
    }
  };
}

// Genera un nombre legible para la ruta
function generateRouteName(routePath: string): string {
  if (routePath === '/') return 'Inicio';
  
  // /my-orders → My Orders
  // /products/:slug → Products
  // /blog/:slug → Blog
  const cleanPath = routePath
    .replace(/^\//, '')           // Quitar / inicial
    .replace(/\/:[^/]+/g, '')     // Quitar parámetros dinámicos
    .replace(/-/g, ' ');          // Guiones a espacios
  
  // Capitalizar cada palabra
  return cleanPath
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Inicio';
}

// ========== PÁGINAS DE PRODUCTO CON SU PROPIO HTML ==========
// Por cada producto de src/data/landings.ts con título y galería escribe
// dist/productos/<slug>/index.html: el mismo index.html, pero ya con el título y
// la foto del producto (para Google, Meta y WhatsApp, que no esperan a JavaScript)
// y con la foto principal y el código de la página pidiéndose desde el inicio.
const SITE_URL = (process.env.SITE_URL || process.env.VITE_SITE_URL || "https://spina.mx").replace(/\/$/, "");
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const HERO_SIZES = "(min-width: 1024px) 55vw, 100vw"; // igual que SIZES en ProductGallery.tsx

// Primera pantalla en HTML puro: logo, foto y título se ven mientras baja el JavaScript.
// Copia las medidas de EcommerceTemplate, ProductGallery y ProductPageUI (si cambian allá,
// cambiar aquí). ProductPageUI la quita en cuanto pinta la página real, en el mismo lugar.
function firstScreen(landing: ProductLanding, hero: LandingPhoto): string {
  const srcset = hero.small ? ` srcset="${hero.small} 800w, ${hero.src} 1200w" sizes="${HERO_SIZES}"` : "";
  const thumbs = '<div class="h-14 w-14 shrink-0 rounded-lg bg-muted md:h-20 md:w-20"></div>'.repeat((landing.gallery?.length ?? 0) + 1);
  return `<div id="primera-pantalla" aria-hidden="true" class="absolute inset-x-0 top-0 z-[60] min-h-screen overflow-hidden bg-background"${landing.accent ? ` style="--accent: ${landing.accent}"` : ""}>
      <div class="border-b"><div class="border-b border-border/60 py-3"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="flex h-10 items-center"><img src="/logo.svg" alt="" class="h-7 md:h-8 w-auto object-contain"></div></div></div></div>
      <div class="py-6"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="max-w-[1400px] mx-auto"><div class="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8 lg:gap-12">
        <div class="lg:col-span-7 min-w-0 lg:relative lg:top-1.5"><div class="space-y-2.5 md:space-y-4 lg:mx-auto lg:max-w-[calc(100vh-15rem)]">
          <div class="relative -mx-4 -mt-6 sm:mx-0 sm:mt-0"><div class="aspect-square overflow-hidden bg-muted/30 sm:rounded-2xl"><img src="${hero.src}"${srcset} alt="" fetchpriority="high" class="h-full w-full object-cover"></div></div>
          <div class="flex gap-2 overflow-hidden md:gap-3">${thumbs}</div>
        </div></div>
        <div class="lg:col-span-5"><div class="space-y-3">
          ${landing.eyebrow ? `<p class="text-xs uppercase tracking-[0.2em] text-accent font-semibold">${escapeHtml(landing.eyebrow)}</p>` : ""}
          <p class="font-montserrat text-2xl md:text-4xl lg:text-[2.5rem] font-bold tracking-tight leading-[1.1] text-balance">${escapeHtml(landing.title ?? "")}</p>
          <div class="h-9 w-56 rounded-md bg-muted"></div>
          ${landing.subtitle ? `<p class="text-base md:text-lg text-muted-foreground leading-relaxed">${escapeHtml(landing.subtitle)}</p>` : ""}
        </div></div>
      </div></div></div></div>
    </div>
    `;
}

function productPages(): Plugin {
  let outDir = "dist";
  let chunks: string[] = [];
  return {
    name: "spina-product-pages",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    generateBundle(_, bundle) {
      const entry = Object.values(bundle).find((c) => c.type === "chunk" && c.isEntry);
      const page = Object.values(bundle).find(
        (c) => c.type === "chunk" && c.facadeModuleId?.endsWith("/src/pages/Product.tsx")
      );
      if (page?.type !== "chunk") return;
      const skip = entry?.type === "chunk" ? [entry.fileName, ...entry.imports] : [];
      chunks = [page.fileName, ...page.imports].filter((f) => !skip.includes(f));
    },
    closeBundle() {
      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const index = fs.readFileSync(indexPath, "utf-8");
      for (const [slug, landing] of Object.entries(LANDINGS)) {
        const hero = landing.gallery?.[0];
        if (!landing.title || !hero) continue;
        const title = escapeHtml(landing.title);
        const description = escapeHtml(landing.subtitle ?? "");
        const url = `${SITE_URL}/productos/${slug}`;
        const image = `${SITE_URL}${hero.src}`;
        // data-rh: react-helmet-async las reemplaza en lugar de duplicarlas
        const head = [
          `<meta data-rh="true" name="description" content="${description}">`,
          `<link data-rh="true" rel="canonical" href="${url}">`,
          `<meta data-rh="true" property="og:title" content="${title}">`,
          `<meta data-rh="true" property="og:description" content="${description}">`,
          `<meta data-rh="true" property="og:type" content="product">`,
          `<meta data-rh="true" property="og:url" content="${url}">`,
          `<meta data-rh="true" property="og:image" content="${image}">`,
          `<meta name="twitter:card" content="summary_large_image">`,
          hero.small
            ? `<link rel="preload" as="image" href="${hero.src}" imagesrcset="${hero.small} 800w, ${hero.src} 1200w" imagesizes="${HERO_SIZES}" fetchpriority="high">`
            : `<link rel="preload" as="image" href="${hero.src}" fetchpriority="high">`,
          `<link rel="preconnect" href="https://ptgmltivisbtvmoxwnhd.supabase.co" crossorigin>`,
          ...chunks.map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`),
        ].join("\n    ");
        const html = index
          .replace(/\s*<meta (?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>/g, "")
          .replace(/<title>[^<]*<\/title>/, `<title>${title} | Spina</title>\n    ${head}`)
          .replace('<div id="root">', () => `${firstScreen(landing, hero)}<div id="root">`);
        const dir = path.join(outDir, "productos", slug);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    componentTagger(), // ✅ Siempre activo para generar IDs estables
    routeExtractor(),  // ✅ Extrae rutas de App.tsx para el routes-bridge
    productPages(),    // ✅ HTML propio por producto: foto y datos listos desde el inicio
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
