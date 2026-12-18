import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Vinyl } from '@/components/brand/Vinyl';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import styles from './not-found.module.css';

function Four() {
  return (
    <svg viewBox="0 0 135 200" fill="currentColor" fillRule="evenodd">
      <path d="M66 0H120V118H135V154H120V200H75V154H0V118ZM75 53L40 118H75Z" />
    </svg>
  );
}

export default function NotFound() {
  const locale = useLocale() === 'en' ? 'en' : 'ru';
  const t = useTranslations('notFound');
  return (
    <section className={styles.page} aria-labelledby="not-found-title">
      <div className={styles.number} aria-hidden="true">
        <Four />
        <Vinyl />
        <Four />
      </div>
      <div className={styles.caption}>
        <h1 id="not-found-title"><span className="visually-hidden">404 · </span>{t('title')}</h1>
        <p>{t('description')}</p>
      </div>
      <nav className={styles.links} aria-label={t('navigation')}>
        <Link href={`/${locale}`}>{t('home')} <ArrowIcon direction="up-right" /></Link>
        <Link href={`/${locale}#work`}>{t('work')} <ArrowIcon direction="up-right" /></Link>
        <Link href={`/${locale}#contacts`}>{t('contacts')} <ArrowIcon direction="up-right" /></Link>
      </nav>
    </section>
  );
}
