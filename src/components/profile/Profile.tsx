import { Nameplate } from '@/components/hero/Nameplate';
import { getLocale, getTranslations } from 'next-intl/server';
import { asMedia, type Project, type SiteContent } from '@/lib/content';
import { About } from './About';
import { Experience } from './Experience';

const examples = ['credit-applications', 'state-education-site', 'ai-image-platform'];

export async function Profile({ site, projects }: { site: SiteContent; projects: Project[] }) {
  const t = await getTranslations('profile');
  const locale = await getLocale();
  const p = site.profile;
  const resume = asMedia(site.resume);
  const [first, second] = t('label').split(' ');
  const stack = t('stack');
  return (
    <>
      <About
        name={p?.title || site.name}
        city={site.city}
        hasProjects={projects.length > 0}
        examples={examples.filter(slug => projects.some(project => project.slug === slug))}
        stackTitle={<><Nameplate word={stack.slice(0, 2)} /><Nameplate word={stack.slice(2)} /></>}
      >
        <Nameplate word={first} />
        <Nameplate word={second} />
      </About>
      <Experience
        roles={p?.experience ?? []}
        team={p?.team || t('teamText')}
        resume={resume?.mimeType === 'application/pdf' ? `/${locale}/resume` : undefined}
      >
        <Nameplate word={t('experienceLabel')} />
      </Experience>
    </>
  );
}
