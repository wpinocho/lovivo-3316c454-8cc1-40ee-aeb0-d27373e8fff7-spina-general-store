import React, { useEffect } from 'react';
import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from '@posthog/react';
import { STORE_ID } from '@/lib/config';

const POSTHOG_KEY = 'phc_ru49b7F3aVosgfA5g91sIGxRC2iBU0RMWFekcI5iSR7';

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window !== 'undefined' && POSTHOG_KEY) {
      posthog.init(POSTHOG_KEY, {
        api_host: '/ingest',
        ui_host: 'https://us.posthog.com',
        person_profiles: 'identified_only',
        capture_pageview: false,
        capture_pageleave: true,
        autocapture: false,
        // @ts-ignore — valid PostHog config, types lag behind SDK
        enable_exception_autocapture: true,
        
        persistence: 'localStorage+cookie',
        cross_subdomain_cookie: false,
        
        debug: process.env.NODE_ENV === 'development',
        
        disable_session_recording: false,
        advanced_disable_decide: false,
        
        loaded: (ph) => {
          console.log('✅ PostHog loaded successfully!');
          console.log('🏪 Store ID:', STORE_ID);

          const storeProperties = {
            store_id: STORE_ID,
            domain: window.location.hostname,
            environment: process.env.NODE_ENV || 'production',
            initialized_at: new Date().toISOString(),
          };

          // Store id en todos los eventos (necesario para experimentos)
          ph.register({ store_id: STORE_ID });

          // group 'store' se conserva para analytics/grouping de reportes.
          ph.group('store', STORE_ID, storeProperties);

          // Evaluación de feature flags de experiments: la condición del flag
          // usa la PERSON property `store_id` (bucketing por distinct_id).
          // Demostrado en dry-run contra la Flags API: 30 eligible IDs →
          // control/test, wrong store → no_condition_match.
          ph.setPersonPropertiesForFlags({ store_id: STORE_ID });

          const groups = ph.getGroups();
          console.log('✅ PostHog group created for store:', STORE_ID);
          console.log('📊 Active groups:', groups);

          // Recarga flags ya con store_id disponible como person property
          ph.reloadFeatureFlags();



          
          ph.capture('$pageview', {
            $current_url: window.location.href,
            $pathname: window.location.pathname,
          });
          console.log('📄 Initial pageview captured after group setup');
        },
      });
    }
  }, []);

  return <PHProvider client={posthog}>{children}</PHProvider>;
}

export { usePostHog, useFeatureFlagVariantKey, useFeatureFlagEnabled } from '@posthog/react';
