---
name: Google Ads integration
description: Multitenant gtag.js loader, GoogleAdsProvider inside BrowserRouter, and Meta→Google event mirroring in tracking-utils
type: feature
---
- `store_settings` provee `google_ads_conversion_id`, `google_ads_purchase_label`, `google_ads_labels` (jsonb); `SettingsContext` los expone como `googleAdsId`, `googleAdsPurchaseLabel`, `googleAdsLabels`.
- `src/lib/google-ads.ts`: carga gtag solo si hay conversionId, con `allow_enhanced_conversions: true` y `send_page_view: false`. API: `init`, `pageView`, `event`, `conversion(labelKey)`, `setUserData`, `purchase`.
- `src/contexts/GoogleAdsContext.tsx`: va DENTRO de `<BrowserRouter>` y dispara `page_view` en cada cambio de ruta SPA.
- `tracking-utils.trackHybrid` refleja los eventos Meta a Google: ViewContent→view_item, AddToCart→add_to_cart, InitiateCheckout→begin_checkout, AddPaymentInfo→add_payment_info, Purchase→purchase (usa `google_ads_purchase_label` + transaction_id = order_id).
- `setUserData` alimenta enhanced conversions (`gtag('set','user_data')`) sin tocar la lógica de Meta/PostHog.
