import { Nameplate } from '@/components/hero/Nameplate';
import { getLocale, getTranslations } from 'next-intl/server';
import { asMedia, type SiteContent } from '@/lib/content';
import { About } from './About';
import { Experience } from './Experience';

export async function Profile({ site }: { site: SiteContent }) {
  const t = await getTranslations('profile');
  const locale = await getLocale();
  const p = site.profile;
  const resume = asMedia(site.resume);
  const [first, second] = t('label').split(' ');
  return (
    <>
      <About
        name={p?.title || site.name}
        city={site.city}
        intro={p?.intro || t('intro')}
        body={p?.body || t('body')}
        stackTitle={<Nameplate word={t('stack')} />}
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
