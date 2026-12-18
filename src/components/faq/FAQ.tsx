import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Project, SiteContent } from '@/lib/content-types';
import { Nameplate } from '@/components/hero/Nameplate';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { QuestionMark } from './QuestionMark';
import styles from './FAQ.module.css';

export async function FAQ({ site, projects }: { site: SiteContent; projects: Project[] }) {
  const t = await getTranslations('faq');
  const gallery = await getTranslations('gallery.projects');
  const examples = projects.filter(({ nda, slug }) =>
    !nda && (slug === 'avgust-promo' || slug === 'ai-image-platform')
  );
  const authored = site.faq?.filter(item => item.question.trim() && item.answer.trim());
  const topics = ['ownership', 'team', 'quality', 'accessibility', 'materials', 'english', 'role'];
  const items = authored?.length ? authored : topics.map(key => ({
    id: key,
    question: t(`${key}.question`),
    answer: t(`${key}.answer`),
  }));

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <div className={styles.poster}>
        <h2 id="faq-title" className={styles.title}>
          <span className="visually-hidden">{t('title')}</span>
          <span aria-hidden="true"><Nameplate word={t('label')} /></span>
        </h2>
        <QuestionMark label={t('next')} />
      </div>
      <div className={styles.content}>
        <div className={styles.list} id="faq-list">
          {items.map((item, index) => (
            <details key={item.id ?? item.question} className={styles.item} name="faq" open={index === 0}>
              <summary className={styles.question}>
                <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>{item.question}</span>
                <span className={styles.symbol} aria-hidden="true" />
              </summary>
              <div className={styles.answer}>
                <p>{item.answer}</p>
                {item.id === 'materials' && examples.map(({ slug }) => (
                  <Link key={slug} href={`/work/${slug}#implementation`}>
                    {gallery(`${slug}.title`)} <ArrowIcon direction="up-right" />
                  </Link>
                ))}
              </div>
            </details>
          ))}
        </div>
        <a className={styles.ask} href="#contacts">{t('ask')} <ArrowIcon direction="down-right" /></a>
      </div>
    </section>
  );
}
