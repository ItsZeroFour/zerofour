import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['ru', 'en'],
  defaultLocale: 'ru',
  localePrefix: 'always',
  // Page metadata owns hreflang, including the canonical Russian x-default.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
