/**
 * Multitenant Google Ads (gtag.js) loader.
 *
 * The conversion ID (AW-XXXXXXXX) and the conversion labels come from
 * `store_settings` so every store on the template loads its own tag.
 * Nothing is injected when the store has no conversion ID configured.
 */

declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

export interface GoogleAdsItem {
  item_id: string;
  item_name?: string;
  price?: number;
  quantity?: number;
  item_category?: string;
  item_variant?: string;
}

export interface GoogleAdsUserData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string; // ISO-2
}

class GoogleAdsService {
  private initialized = false;
  private conversionId: string | null = null;
  private purchaseLabel: string | null = null;
  private labels: Record<string, string> = {};

  get isReady(): boolean {
    return this.initialized && typeof window !== 'undefined' && !!window.gtag;
  }

  get id(): string | null {
    return this.conversionId;
  }

  init(
    conversionId?: string | null,
    purchaseLabel?: string | null,
    labels?: Record<string, string> | null
  ): void {
    if (typeof window === 'undefined') return;
    if (!conversionId) return;

    this.purchaseLabel = purchaseLabel || null;
    this.labels = labels || {};

    if (this.initialized && this.conversionId === conversionId) return;

    this.conversionId = conversionId;

    // gtag bootstrap
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer.push(arguments);
      } as any;
      window.gtag('js', new Date());
    }

    const src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(conversionId)}`;
    if (!document.querySelector(`script[src="${src}"]`)) {
      const script = document.createElement('script');
      script.async = true;
      script.src = src;
      document.head.appendChild(script);
    }

    window.gtag('config', conversionId, {
      allow_enhanced_conversions: true,
      send_page_view: false,
    });

    this.initialized = true;
    console.log('Google Ads initialized with ID:', conversionId);
  }

  /** SPA page view. */
  pageView(path?: string): void {
    if (!this.isReady || !this.conversionId) return;
    window.gtag('event', 'page_view', {
      send_to: this.conversionId,
      page_path: path || window.location.pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }

  /** Generic gtag event scoped to this store's tag. */
  event(name: string, params: Record<string, any> = {}): void {
    if (!this.isReady || !this.conversionId) return;
    window.gtag('event', name, { send_to: this.conversionId, ...params });
  }

  /**
   * Enhanced conversions: user-provided data. gtag hashes it in the browser.
   */
  setUserData(data: GoogleAdsUserData): void {
    if (!this.isReady || !data) return;

    const address: Record<string, string> = {};
    if (data.firstName) address.first_name = data.firstName.trim().toLowerCase();
    if (data.lastName) address.last_name = data.lastName.trim().toLowerCase();
    if (data.city) address.city = data.city.trim().toLowerCase();
    if (data.state) address.region = data.state.trim().toLowerCase();
    if (data.zip) address.postal_code = data.zip.replace(/\s+/g, '');
    if (data.country) address.country = data.country.trim().toUpperCase();

    const payload: Record<string, any> = {};
    if (data.email) payload.email = data.email.trim().toLowerCase();
    if (data.phone) {
      const digits = data.phone.replace(/\D/g, '');
      if (digits) payload.phone_number = `+${digits}`;
    }
    if (Object.keys(address).length > 0) payload.address = address;
    if (Object.keys(payload).length === 0) return;

    window.gtag('set', 'user_data', payload);
  }

  /**
   * Fires a conversion using a label from `google_ads_labels`
   * (e.g. `add_to_cart`, `begin_checkout`). No-ops when the label is absent.
   */
  conversion(labelKey: string, params: Record<string, any> = {}): void {
    if (!this.isReady || !this.conversionId) return;
    const label = this.labels?.[labelKey];
    if (!label) return;
    window.gtag('event', 'conversion', {
      send_to: `${this.conversionId}/${label}`,
      ...params,
    });
  }

  /** Purchase conversion + GA4-style purchase event. */
  purchase(data: {
    value: number;
    currency: string;
    transactionId?: string;
    items?: GoogleAdsItem[];
  }): void {
    if (!this.isReady || !this.conversionId) return;

    const base = {
      value: data.value,
      currency: (data.currency || 'MXN').toUpperCase(),
      ...(data.transactionId ? { transaction_id: data.transactionId } : {}),
      ...(data.items && data.items.length > 0 ? { items: data.items } : {}),
    };

    if (this.purchaseLabel) {
      window.gtag('event', 'conversion', {
        send_to: `${this.conversionId}/${this.purchaseLabel}`,
        ...base,
      });
    }

    window.gtag('event', 'purchase', { send_to: this.conversionId, ...base });
  }
}

export const googleAds = new GoogleAdsService();
