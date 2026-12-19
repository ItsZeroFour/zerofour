import { getLocale, getTranslations } from 'next-intl/server';
import type { Project } from '@/lib/content-types';
import { Nameplate } from '@/components/hero/Nameplate';
import { WorkGallery } from './WorkGallery';
import { Brands } from './Brands';
import { projectPreview } from './project-preview';
import styles from './Work.module.css';

export async function Work({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  const t = await getTranslations();
  const locale = await getLocale();
  const title = t('work.title');

  return (
    <>
      <section id="work" className={styles.work} aria-labelledby="work-title">
        <h2 id="work-title" className={styles.title}>
          <span className="visually-hidden">{title}</span>
          <span aria-hidden="true"><Nameplate word={title} /></span>
        </h2>
        <WorkGallery
          pdf={`/portfolio/Daniil-Andreev-Engineering-Portfolio-${locale.toUpperCase()}.pdf`}
          projects={projects.map(project => projectPreview(project, t))}
        />
      </section>
      <Brands />
    </>
  );
}
