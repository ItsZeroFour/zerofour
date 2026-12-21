import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { getProjects, getSite } from '@/lib/content';
import { Hero } from '@/components/hero/Hero';
import { Work } from '@/components/work/Work';
import { projectPreview } from '@/components/work/project-preview';
import { Approach } from '@/components/approach/Approach';
import { Profile } from '@/components/profile/Profile';
import { VerifiedSkills } from '@/components/skills/VerifiedSkills';
import { Contacts } from '@/components/contacts/Contacts';
import { FAQ } from '@/components/faq/FAQ';
import { Recommendations } from '@/components/recommendations/Recommendations';
import { PageTransition } from '@/components/motion/PageTransition';
import { metadataFor, safeJsonLd, siteSchema } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return metadataFor(await getSite(locale), locale);
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [site, projects, t] = await Promise.all([getSite(locale), getProjects(locale), getTranslations()]);
  const schema = siteSchema(site, locale, projects.map(project => projectPreview(project, t)));

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <Hero site={site} projects={projects} />
      <Work projects={projects} />
      <Approach projects={projects} />
      <Profile site={site} hasProjects={projects.length > 0} />
      <VerifiedSkills />
      <Recommendations site={site} />
      <FAQ site={site} projects={projects} />
      <Contacts site={site} />
    </PageTransition>
  );
}
