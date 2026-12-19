import contacts from './contacts.json';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { asImageMedia, type Project, type SiteContent } from './content-types';

export function siteOrigin(): URL {
  for (const value of [process.env.NEXT_PUBLIC_SERVER_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]) {
    if (!value) continue;
    try {
      const url = new URL(value.includes('://') ? value : `https://${value}`);
      if (url.protocol === 'http:' || url.protocol === 'https:') return new URL(url.origin);
    } catch { /* Try the next configured deployment URL. */ }
  }
  return new URL('http://localhost:3000');
}

export const absoluteUrl = (path: string) => new URL(path, siteOrigin()).href;

export function languageUrls(path: string) {
  const ru = absoluteUrl(`/ru${path}`);
  return { ru, en: absoluteUrl(`/en${path}`), 'x-default': ru };
}

export async function metadataFor(site: SiteContent, locale: Locale, page?: Project | 'recruiter'): Promise<Metadata> {
  const t = await getTranslations({ locale });
  const project = typeof page === 'object' ? page : undefined;
  const path = project ? `/work/${encodeURIComponent(project.slug)}` : page === 'recruiter' ? '/recruiter' : '';
  let title = site.seoTitle || `${site.name} · ${site.role}`;
  let description = site.seoDescription || site.lead;
  if (project) {
    const key = `seo.projects.${project.slug}`;
    const caption = `gallery.projects.${project.slug}.caption`;
    title = `${t.has(key) ? t(key) : project.title} · ${site.name}`;
    description = t.has(caption) ? t(caption) : project.summary;
  } else if (page === 'recruiter') {
    title = t('seo.recruiterTitle', { name: site.name, role: site.role });
    description = t('seo.recruiterDescription');
  }
  const image = project ? null : asImageMedia(site.ogImage);
  const url = absoluteUrl(`/${locale}${path}`);
  const images = [{
    url: absoluteUrl(image?.sizes?.og?.url || image?.url || `/${locale}${project ? path : ''}/og.png`),
    alt: image?.alt || (project ? `${project.title} · ${site.name}` : `${site.name} · ${site.role}`),
    ...(image ? {} : { width: 1200, height: 630, type: 'image/png' }),
  }];
  return {
    metadataBase: siteOrigin(),
    title,
    description,
    applicationName: 'ZeroFour',
    authors: [{ name: site.name, url: absoluteUrl(`/${locale}#about`) }],
    alternates: {
      canonical: url,
      languages: languageUrls(path),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'ZeroFour',
      ...(project ? { type: 'article', authors: [absoluteUrl(`/${locale}#about`)] } : { type: 'website' }),
      locale: locale === 'ru' ? 'ru_RU' : 'en_US',
      alternateLocale: locale === 'ru' ? 'en_US' : 'ru_RU',
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  };
}

export const safeJsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

export function siteSchema(site: SiteContent, locale: Locale, projects: Pick<Project, 'slug' | 'title'>[]) {
  const portrait = asImageMedia(site.portrait);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        name: site.seoTitle || site.name,
        description: site.seoDescription || site.lead,
        url: absoluteUrl(`/${locale}`),
        inLanguage: locale,
        mainEntity: { '@id': absoluteUrl('/#person') },
        isPartOf: { '@id': absoluteUrl('/#website') },
        hasPart: projects.map(project => {
          const url = absoluteUrl(`/${locale}/work/${encodeURIComponent(project.slug)}`);
          return {
            '@type': 'CreativeWork',
            '@id': `${url}#case-study`,
            name: project.title,
            url,
            author: { '@id': absoluteUrl('/#person') },
          };
        }),
      },
      {
        '@type': 'Person',
        '@id': absoluteUrl('/#person'),
        name: site.name,
        jobTitle: site.role,
        description: site.lead,
        url: absoluteUrl(`/${locale}#about`),
        image: absoluteUrl(portrait?.url || '/images/andreev.webp'),
        sameAs: [contacts.habr, site.github, site.linkedin, site.hh].filter(Boolean),
      },
      {
        '@type': 'WebSite',
        '@id': absoluteUrl('/#website'),
        name: 'ZeroFour',
        url: absoluteUrl(`/${locale}`),
        inLanguage: ['ru', 'en'],
        author: { '@id': absoluteUrl('/#person') },
      },
    ],
  };
}

export function projectSchema(site: SiteContent, project: Project, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': absoluteUrl(`/${locale}/work/${encodeURIComponent(project.slug)}#case-study`),
    name: project.title,
    description: project.summary,
    genre: locale === 'ru' ? 'Разбор проекта' : 'Project case study',
    url: absoluteUrl(`/${locale}/work/${encodeURIComponent(project.slug)}`),
    inLanguage: locale,
    author: { '@type': 'Person', '@id': absoluteUrl('/#person'), name: site.name },
    isPartOf: { '@id': absoluteUrl('/#website') },
    image: absoluteUrl(`/${locale}/work/${encodeURIComponent(project.slug)}/og.png`),
  };
}
