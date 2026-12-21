import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { type Project, type SiteContent } from '@/lib/content';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Identity, ModeSwitch, Resume, Signature } from './Identity';
import { CodePortrait } from './CodePortrait';
import styles from './Hero.module.css';

const previews = ['retail-promo-game', 'ai-image-platform', 'credit-applications'];

export async function Hero({ site, projects }: { site: SiteContent; projects: Project[] }) {
  const t = await getTranslations('portrait');
  const mode = await getTranslations('recruiter');

  return (
    <section className={styles.hero} aria-label={site.name}>
      <Identity site={site} />
      <CodePortrait><Signature /></CodePortrait>
      <ModeSwitch />
      <div className={styles.bio}>
        <div>
          <p className={styles.role}>
            <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <path key={index} d="M20 0V40" stroke="currentColor" strokeWidth="4.3" transform={`rotate(${index * 30} 20 20)`} />
              ))}
            </svg>
            Frontend<br />Engineer
          </p>
          <p className={styles.credentials}>
            <span>{t('stack')}</span>
            <span>{t('experience')}</span>
          </p>
        </div>
        <Resume site={site} />
      </div>
      <a className={styles.work} href={projects.length ? '#work' : '#contacts'}>
        {previews.map((slug) => projects.some(project => project.slug === slug) && (
          <Image key={slug} className={styles.peek} alt="" width={550} height={688}
            src={`/images/work/${slug}.webp`} fetchPriority="low" unoptimized />
        ))}
        <span>{projects.length ? site.cta : t('contact')}</span>
        <span>{projects.length ? mode('cases') : t('contact')}</span>
        <ArrowIcon direction="down-right" />
      </a>
    </section>
  );
}
