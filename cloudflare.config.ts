import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'entity-technologies-website',
    compatibilityDate: '2026-12-14',
    compatibilityFlags: ['nodejs_compat'],
    assets: { notFoundHandling: '404-page' },
    observability: { enabled: true },
    env: {
      DB: bindings.d1({ name: 'entity-local', id: '11111111-1111-4111-8111-111111111111' }),
      MEDIA: bindings.r2({ name: 'entity-local-media' }),
      ENVIRONMENT: bindings.text('local'),
      SITE_ORIGIN: bindings.text('http://localhost:8787'),
      TURNSTILE_SITE_KEY: bindings.text('1x00000000000000000000AA'),
    },
  },
});
