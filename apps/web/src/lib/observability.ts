import * as Sentry from '@sentry/react';

// browserTracingIntegration also reports LCP, INP and CLS
Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: 1.0,
});