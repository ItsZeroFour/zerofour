import { getLocale, getTranslations } from 'next-intl/server';
import { asMedia, type SiteContent } from '@/lib/content';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Nameplate } from './Nameplate';
import { Link } from '@/i18n/navigation';
import styles from './Hero.module.css';

export function Identity({ site }: { site: SiteContent }) {
  const [first, ...last] = site.name.trim().split(/\s+/);
  return (
    <h1 className={styles.title}>
      <span className="visually-hidden">{site.name} — {site.role}</span>
      <span aria-hidden="true"><Nameplate word={first} /></span>
      <span aria-hidden="true"><Nameplate word={last.join(' ')} /></span>
    </h1>
  );
}

export function Signature() {
  return (
    <svg className={styles.ink} viewBox="0 0 640 274" fill="none" aria-hidden="true">
      <path pathLength="1" d="M37 181C-8 168 126 78 257 51C368 28 359 73 264 130C218 157 137 184 107 181C76 178 245 88 289 68C344 43 202 205 218 198C254 182 354 41 402 21C438 6 288 228 327 187C356 157 415 105 424 114C429 118 396 158 410 151C432 141 462 102 466 112C468 116 452 140 469 133L532 106M106 253Q379 160 604 133L558 149" />
    </svg>
  );
}

export async function Resume({ site }: { site: SiteContent }) {
  if (asMedia(site.resume)?.mimeType !== 'application/pdf') return null;
  const t = await getTranslations('portrait');
  const locale = await getLocale();
  return (
    <a className={styles.resume} href={`/${locale}/resume`} download aria-label={t('resume')}>
      {t('resumeShort')} <ArrowIcon direction="down" />
    </a>
  );
}

export async function ModeSwitch({ compact = false }: { compact?: boolean }) {
  const t = await getTranslations('recruiter');
  return (
    <nav className={styles.toggle} aria-label={t('format')}>
      <Link href="/" transitionTypes={['unfold']} aria-current={!compact ? 'page' : undefined}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M9 10V8m6 2V8M8 14q4 5 8 0" />
        </svg>
        <span>{t('regular')}</span>
      </Link>
      <Link href="/recruiter" transitionTypes={['fold']} aria-current={compact ? 'page' : undefined}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18" aria-hidden="true">
          <path d="M3 6h18v14H3zM8 6V3h8v3M3 11q9 4 18 0M12 11v4" />
        </svg>
        <span>{t('compact')}</span>
      </Link>
    </nav>
  );
}
