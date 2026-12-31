import { bindings, defineConfig } from 'cf/config';

export default defineConfig((ctx) => {
  const staging = ctx.mode === 'staging';
  const preview = ctx.mode === 'preview';
  const production = ctx.mode === 'prod';

  return {
    worker: {
      name: staging
        ? 'entity-technologies-staging'
        : preview
          ? 'entity-technologies-preview'
          : 'entity-technologies-website',
      compatibilityDate: '2026-12-14',
      compatibilityFlags: ['nodejs_compat'],
      previewUrls: false,
      ...(production ? { workersDev: false, domains: ['www.entitytechnologiesltd.co.uk'] } : {}),
      assets: { notFoundHandling: '404-page' },
      observability: { enabled: true },
      env: staging
        ? {
            DB: bindings.d1({ name: 'entity-technologies-staging-db', id: '03d3a935-8374-4c04-a382-693f0ce11f23' }),
            MEDIA: bindings.r2({ name: 'entity-technologies-staging-media' }),
            ENVIRONMENT: bindings.text('staging'),
            SITE_ORIGIN: bindings.text('https://entity-technologies-staging.elmochilyas.workers.dev'),
            ACCESS_ISSUER: bindings.text('https://sparkling-glitter-22b1.cloudflareaccess.com'),
            ACCESS_AUD: bindings.text('5c904d3e6b856689c5d039247495d33da44110a235165e73e4f8ca997fea62cc'),
            ADMIN_EMAILS: bindings.text('elmochilyas@gmail.com'),
            CONTACT_SUBMISSIONS_ENABLED: bindings.text('false'),
            CONTACT_PRIVACY_APPROVED: bindings.text('false'),
            ANALYTICS_ENABLED: bindings.text('false'),
            GA_MEASUREMENT_ID: bindings.text(''),
            TURNSTILE_SITE_KEY: bindings.text('0x4AAAAAAGyXcd-XNL6G3LLl'),
          }
        : preview
          ? {
              DB: bindings.d1({ name: 'entity-technologies-preview-db', id: '5e17f3c9-ba13-43bf-813c-62f2c1c415fc' }),
              MEDIA: bindings.r2({ name: 'entity-technologies-preview-media' }),
              ENVIRONMENT: bindings.text('staging'),
              SITE_ORIGIN: bindings.text('https://entity-technologies-preview.entity-technologies.workers.dev'),
              ACCESS_ISSUER: bindings.text('https://proud-pond-c695.cloudflareaccess.com'),
              ACCESS_AUD: bindings.text('48879331d089abdd15d50f5ce9d1434fc33d43358d0121ed4ca941ef22c8e122'),
              ADMIN_EMAILS: bindings.text('elmochilyas@gmail.com,Shazad1210@googlemail.com'),
              CONTACT_SUBMISSIONS_ENABLED: bindings.text('false'),
              CONTACT_PRIVACY_APPROVED: bindings.text('false'),
              ANALYTICS_ENABLED: bindings.text('false'),
              GA_MEASUREMENT_ID: bindings.text(''),
              TURNSTILE_SITE_KEY: bindings.text('0x4AAAAAAHCbGa7JcdVp_m6c'),
            }
        : production
          ? {
              DB: bindings.d1({ name: 'entity-technologies-production-db', id: '94c97ca3-96bc-4851-be4b-1ad9370ad0e5' }),
              MEDIA: bindings.r2({ name: 'entity-technologies-production-media' }),
              ENVIRONMENT: bindings.text('production'),
              SITE_ORIGIN: bindings.text('https://www.entitytechnologiesltd.co.uk'),
              ACCESS_ISSUER: bindings.text('https://proud-pond-c695.cloudflareaccess.com'),
              ACCESS_AUD: bindings.text('8830ee91bde4a059a54153a7fcb79abbf02cd006885f8882bd064f6c55a53bb7'),
              ADMIN_EMAILS: bindings.text('elmochilyas@gmail.com,Shazad1210@googlemail.com'),
              MAIL_FROM: bindings.text('Entity Technologies <notifications@send.entitytechnologiesltd.co.uk>'),
              ENQUIRY_RECIPIENT: bindings.text('Enquiry@entitytechnologiesltd.co.uk'),
              TURNSTILE_SITE_KEY: bindings.text('0x4AAAAAAG-Gqvh0mGJJlfsW'),
              CONTACT_SUBMISSIONS_ENABLED: bindings.text('true'),
              CONTACT_PRIVACY_APPROVED: bindings.text('true'),
              ANALYTICS_ENABLED: bindings.text('true'),
              GA_MEASUREMENT_ID: bindings.text('G-JWKG5PX0XM'),
              INDEXNOW_KEY: bindings.text('e7a4c91f2b8d406ea3519c8d72f6b04a'),
              AI_TRAINING_CRAWLERS_DISALLOW: bindings.text('false'),
            }
          : {
              DB: bindings.d1({ name: 'entity-local', id: '11111111-1111-4111-8111-111111111111' }),
              MEDIA: bindings.r2({ name: 'entity-local-media' }),
              ENVIRONMENT: bindings.text('local'),
              SITE_ORIGIN: bindings.text('http://localhost:8787'),
              TURNSTILE_SITE_KEY: bindings.text('1x00000000000000000000AA'),
            },
    },
  };
});
