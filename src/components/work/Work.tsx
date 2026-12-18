import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import type { Project } from '@/lib/content-types';
import { Nameplate } from '@/components/hero/Nameplate';
import { WorkGallery } from './WorkGallery';
import { projectPreview } from './project-preview';
import styles from './Work.module.css';

const credits = [
  ['yandex', 'Яндекс', 'Yandex'],
  ['kino', 'Кинопоиск', 'Kinopoisk'],
  ['fund', 'Фонд кино', 'Cinema Fund'],
  ['tbank', 'Т-Банк', 'T-Bank'],
];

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
      <section className={styles.brands} id="brands" aria-labelledby="brands-title">
        <h2 id="brands-title">{t('work.brands')}</h2>
        <ul className={styles.film}>
          {credits.map(([id, ru, en], index) => (
            <li key={id} className={styles[id]}>
              <span aria-hidden="true">0{index + 1} ▸</span>
              <Image src={`/brand/${id}.svg`} width={300} height={100}
                alt={locale === 'ru' ? ru : en} unoptimized />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
