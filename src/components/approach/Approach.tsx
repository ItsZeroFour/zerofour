import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Project } from '@/lib/content-types';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Nameplate } from '@/components/hero/Nameplate';
import { Generation } from './Generation';
import styles from './Method.module.css';

export async function Approach({ projects }: { projects: Project[] }) {
  const t = await getTranslations('approach');
  const hasCase = projects.some(project => project.slug === 'ai-image-platform');

  return (
    <section id="approach" className={styles.method} aria-labelledby="approach-title">
      <h2 id="approach-title">
        <span className="visually-hidden">{t('title')}</span>
        <span aria-hidden="true"><Nameplate word={t('word')} /></span>
      </h2>
      {hasCase && (
        <Link className={styles.case} href="/work/ai-image-platform">
          {t('case')} <ArrowIcon direction="up-right" />
        </Link>
      )}
      <Generation />
    </section>
  );
}
