import { getTranslations } from 'next-intl/server';
import { Nameplate } from '@/components/hero/Nameplate';
import type { SiteContent } from '@/lib/content-types';
import { ReferenceRequest } from './ReferenceRequest';
import styles from './Recommendations.module.css';

export async function Recommendations({ site }: { site: SiteContent }) {
  const items = site.recommendations?.filter(item => item.author.trim() && item.quote.trim()) ?? [];
  const reference = items.find(item =>
    /^(александр|alexander|alexandr)(\s|$)/i.test(item.author.trim()) && /new narrative/i.test(item.role ?? '')
  );
  const others = items.filter(item => item !== reference);
  const t = await getTranslations('recommendations');
  const title = t('title');

  return (
    <section id="recommendations" className={styles.section} aria-labelledby="recommendations-title">
      <h2 className={styles.title} id="recommendations-title">
        <span className="visually-hidden">{title}</span>
        <span aria-hidden="true"><Nameplate word={title} /></span>
      </h2>
      <ReferenceRequest telegram={site.telegram} email={site.email}>
        <h3 className={styles.name}>
          {reference?.author ?? t('alexander')}
          <svg viewBox="0 0 360 29" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path pathLength="1" d="M5 22Q111 1 349 7Q239 11 158 24Q232 17 355 16" />
          </svg>
        </h3>
        <p className={styles.role}>{reference?.role?.trim() || t('alexanderRole')}</p>
        {reference ? (
          <blockquote className={styles.intro}>
            {reference.quote}
            {reference.source?.trim() && <cite>{t('source')} · {reference.source}</cite>}
          </blockquote>
        ) : <p className={styles.intro}>{t('intro')}</p>}
      </ReferenceRequest>
      {others.length > 0 && (
        <ol className={styles.list}>
          {others.map((item, index) => (
            <li key={item.id ?? index}>
              <figure className={styles.recommendation}>
                <blockquote><p>{item.quote}</p></blockquote>
                <figcaption>
                  <strong>{item.author}</strong>
                  {item.role?.trim() ? <span>{item.role}</span> : null}
                  {item.source?.trim() ? <cite>{t('source')} · {item.source}</cite> : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
