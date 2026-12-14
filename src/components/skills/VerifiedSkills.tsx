import { getLocale, getTranslations } from 'next-intl/server';
import { Nameplate } from '@/components/hero/Nameplate';
import { SkillDisks } from './SkillDisks';

const certificates = [
  { skill: 'JavaScript', level: 'advanced', file: 'javascript', until: '2027-11-25' },
  { skill: 'HTML', level: 'advanced', file: 'html', until: '2027-10-13' },
  { skill: 'CSS', level: 'advanced', file: 'css', until: '2027-10-13' },
  { skill: 'Git', level: 'intermediate', file: 'git', until: '2027-10-13' },
  { skill: 'API', level: 'intermediate', file: 'api', until: '2027-10-13' },
  { skill: 'Linux', level: 'basic', file: 'linux', until: '2027-10-14' },
] as const;

export async function VerifiedSkills() {
  const [t, locale] = await Promise.all([getTranslations('verifiedSkills'), getLocale()]);
  const date = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
  return (
    <SkillDisks items={certificates.map(certificate => ({
      ...certificate,
      level: t(certificate.level),
      date: date.format(new Date(certificate.until)),
    }))}>
      <span className="visually-hidden">{t('label')}</span>
      <span aria-hidden="true"><Nameplate word={t('title')} /></span>
    </SkillDisks>
  );
}
