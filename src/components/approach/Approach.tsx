import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Project } from '@/lib/content-types';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Nameplate } from '@/components/hero/Nameplate';
import { Camera } from './Camera';
import styles from './Method.module.css';

export async function Approach({ projects }: { projects: Project[] }) {
  const t = await getTranslations('approach');
  const scanner = projects.some(project => project.slug === 'credit-applications');

  return (
    <section id="approach" className={styles.method} aria-labelledby="approach-title">
      <h2 id="approach-title">
        <span className="visually-hidden">{t('title')}</span>
        <span aria-hidden="true"><Nameplate word={t('word')} /></span>
      </h2>
      <Camera />
      {scanner && (
        <Link className={styles.case} href="/work/credit-applications">
          {t('case')} <ArrowIcon direction="up-right" />
        </Link>
      )}
    </section>
  );
}
