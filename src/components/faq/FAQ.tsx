import { getTranslations } from 'next-intl/server';
import type { SiteContent } from '@/lib/content-types';
import { Nameplate } from '@/components/hero/Nameplate';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { QuestionMark } from './QuestionMark';
import styles from './FAQ.module.css';

export async function FAQ({ site }: { site: SiteContent }) {
  const t = await getTranslations('faq');
  const authored = site.faq?.filter(item => item.question.trim() && item.answer.trim());
  const items = authored?.length ? authored : ['backend', 'accessibility', 'english', 'jobSearch'].map(key => ({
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
              <p className={styles.answer}>{item.answer}</p>
            </details>
          ))}
        </div>
        <a className={styles.ask} href="#contacts">{t('ask')} <ArrowIcon direction="down-right" /></a>
      </div>
    </section>
  );
}
