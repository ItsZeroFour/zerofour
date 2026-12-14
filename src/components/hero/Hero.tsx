import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { asMedia, type Project, type SiteContent } from '@/lib/content';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Nameplate } from './Nameplate';
import { CodePortrait } from './CodePortrait';
import styles from './Hero.module.css';

const previews = [
  ['kind-appliance-repair', 'kind'],
  ['nordan', 'nordan'],
  ['avgust-promo', 'august'],
];

export async function Hero({ site, projects }: { site: SiteContent; projects: Project[] }) {
  const t = await getTranslations('portrait');
  const locale = await getLocale();
  const resume = asMedia(site.resume);
  const [first, ...last] = site.name.trim().split(/\s+/);

  return (
    <section className={styles.hero} aria-label={site.name}>
      <h1 className={styles.title}>
        <span className="visually-hidden">{site.name} — {site.role}</span>
        <span aria-hidden="true"><Nameplate word={first} /></span>
        <span aria-hidden="true"><Nameplate word={last.join(' ')} /></span>
      </h1>
      <CodePortrait />
      <div className={styles.bio}>
        <p className={styles.role}>
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
            {Array.from({ length: 6 }, (_, index) => (
              <path key={index} d="M20 0V40" stroke="currentColor" strokeWidth="4.3" transform={`rotate(${index * 30} 20 20)`} />
            ))}
          </svg>
          Frontend<br />Developer
        </p>
        {resume?.mimeType === 'application/pdf' && (
          <a className={styles.resume} href={`/${locale}/resume`} download aria-label={t('resume')}>
            {t('resumeShort')} <ArrowIcon direction="down" />
          </a>
        )}
      </div>
      <a className={styles.work} href={projects.length ? '#work' : '#contacts'}>
        {previews.map(([slug, file]) => projects.some(project => project.slug === slug && !project.nda) && (
          <Image key={slug} className={styles.peek} alt="" width={432} height={242}
            src={`/images/peek-${file}.webp`} fetchPriority="low" unoptimized />
        ))}
        <span>{projects.length ? site.cta : t('contact')}</span>
        <ArrowIcon direction="down-right" />
      </a>
    </section>
  );
}
