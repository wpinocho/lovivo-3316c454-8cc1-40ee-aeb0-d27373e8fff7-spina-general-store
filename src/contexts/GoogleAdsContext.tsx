import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '@/contexts/SettingsContext';
import { googleAds } from '@/lib/google-ads';

interface GoogleAdsContextType {
  conversionId: string | null;
  isEnabled: boolean;
}

const GoogleAdsContext = createContext<GoogleAdsContextType>({
  conversionId: null,
  isEnabled: false,
});

interface GoogleAdsProviderProps {
  children: ReactNode;
}

/**
 * Loads the store's gtag.js tag (when configured) and fires a `page_view`
 * on every SPA route change. Must live INSIDE <BrowserRouter>.
 */
export const GoogleAdsProvider = ({ children }: GoogleAdsProviderProps) => {
  const { googleAdsId, googleAdsPurchaseLabel, googleAdsLabels } = useSettings();
  const location = useLocation();

  useEffect(() => {
    if (!googleAdsId) return;
    googleAds.init(googleAdsId, googleAdsPurchaseLabel, googleAdsLabels);
  }, [googleAdsId, googleAdsPurchaseLabel, googleAdsLabels]);

  useEffect(() => {
    if (!googleAdsId) return;
    googleAds.pageView(location.pathname + location.search);
  }, [googleAdsId, location.pathname, location.search]);

  return (
    <GoogleAdsContext.Provider value={{ conversionId: googleAdsId, isEnabled: !!googleAdsId }}>
      {children}
    </GoogleAdsContext.Provider>
  );
};

export const useGoogleAds = () => useContext(GoogleAdsContext);
