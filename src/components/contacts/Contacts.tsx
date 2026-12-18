import contacts from '@/lib/contacts.json';
import { getLocale, getTranslations } from 'next-intl/server';
import { asMedia, type SiteContent } from '@/lib/content';
import { Mark } from '@/components/brand/Mark';
import { Nameplate } from '@/components/hero/Nameplate';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { ContactPlane, Email } from './ContactActions';
import styles from './Contacts.module.css';

export async function Contacts({ site }: { site: SiteContent }) {
  const t = await getTranslations('contacts');
  const resume = asMedia(site.resume);
  const locale = await getLocale();
  const links = [
    { label: t('habr'), href: contacts.habr },
    { label: 'GitHub', href: site.github },
    { label: 'LinkedIn', href: site.linkedin },
    { label: 'hh.ru', href: site.hh },
  ];

  return (
    <footer id="contacts" className={styles.section} aria-labelledby="contacts-title">
      <h2 id="contacts-title" className={styles.title}>
        <span className="visually-hidden">{t('title')}</span>
        <span aria-hidden="true"><Nameplate word={t('title')} /></span>
      </h2>
      <div className={styles.scene}>
        <p className={styles.lead}>{t('lead')}</p>
        {site.email && <Email address={site.email} />}
        <div className={styles.links}>
          {site.telegram ? (
            <a className={styles.telegram} href={`https://t.me/${site.telegram}`} target="_blank" rel="noopener noreferrer">
              <ContactPlane />
              Telegram <ArrowIcon direction="up-right" />
            </a>
          ) : <ContactPlane />}
          {resume?.mimeType === 'application/pdf' && (
            <a className={styles.link} href={`/${locale}/resume`} download>
              {t('resume')} PDF <ArrowIcon direction="down" />
            </a>
          )}
          {links.map(({ label, href }) => href && (
            <a key={label} className={styles.link} href={href} target="_blank" rel="noopener noreferrer">
              {label} <ArrowIcon direction="up-right" />
            </a>
          ))}
        </div>
      </div>
      <div className={styles.bottom}>
        <Mark className={styles.mark} accent />
        <p>© {new Date().getFullYear()} {site.name}</p>
        <a className={styles.link} href="#top">{t('top')} <ArrowIcon direction="down" /></a>
      </div>
    </footer>
  );
}
