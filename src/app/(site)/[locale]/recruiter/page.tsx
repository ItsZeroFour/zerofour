import Image from 'next/image';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Identity, ModeSwitch, Resume, Signature } from '@/components/hero/Identity';
import { PageTransition } from '@/components/motion/PageTransition';
import { stack } from '@/components/profile/stack';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { projectPreview } from '@/components/work/project-preview';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getProjects, getSite } from '@/lib/content';
import { metadataFor } from '@/lib/seo';
import contacts from '@/lib/contacts.json';
import styles from './Recruiter.module.css';

type Props = { params: Promise<{ locale: string }> };
const priorityProjects = ['credit-applications', 'state-education-site', 'ai-image-platform'];

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return metadataFor(await getSite(locale), locale, 'recruiter');
}

export default async function RecruiterPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [site, projects, t] = await Promise.all([getSite(locale), getProjects(locale), getTranslations()]);
  const selected = priorityProjects.flatMap(slug => projects.filter(project => project.slug === slug));
  const jobs = site.profile?.experience ?? [];

  return (
    <PageTransition>
      <article className={styles.sheet}>
        <header className={styles.mast}>
          <div className={styles.photo}>
            <Image src="/images/andreev.webp" width={1254} height={1254} alt="" unoptimized preload />
            <Signature />
          </div>
          <Identity site={site} />
          <div className={styles.byline}>
            <strong>{site.role}</strong>
            <span>{t('recruiter.location')}</span>
          </div>
          <ModeSwitch compact />
          <div className={styles.files}>
            <Resume site={site} />
            <a href={`/portfolio/Daniil-Andreev-Engineering-Portfolio-${locale.toUpperCase()}.pdf`} download>
              {t('work.downloadPortfolio')} <ArrowIcon direction="down" />
            </a>
          </div>
        </header>

        <div className={styles.body}>
          <section className={styles.experience} id="experience">
            <h2>{t('recruiter.experience')}</h2>
            {jobs.length ? jobs.map(({ id, title, period }) => (
              <div className={styles.job} key={id ?? title}>
                <h3>{title.replace(`${site.role} · `, '')}</h3>
                <span>{period}</span>
              </div>
            )) : null}
            <p><strong>{t('recruiter.tenure')}</strong> {t('recruiter.team')}</p>
            <Link href="/#recommendations" className={styles.all}>{t('recruiter.reference')}</Link>
          </section>

          <section className={styles.projects} id="work">
            <h2>{t('recruiter.results')}</h2>
            <ul>
              {selected.map(project => {
                const { title, slug, image } = projectPreview(project, t);
                const key = `recruiter.${slug}`;
                return (
                  <li key={slug}>
                    <Link href={`/work/${slug}`} className={styles.case}>
                      <div className={styles.figure} data-compact={slug !== 'ai-image-platform' || undefined}>
                        <strong>{t(`${key}.metric`)}</strong>
                        {t(`${key}.label`)}
                      </div>
                      <div className={styles.caption}>
                        <h3>{title} <ArrowIcon direction="up-right" /></h3>
                        <p>{t(`${key}.text`)}</p>
                      </div>
                      {image && <Image src={image} alt="" width={110} height={138} unoptimized />}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href="/#work" className={styles.all}>{t('work.archive')} ({projects.length}) <ArrowIcon direction="down-right" /></Link>
          </section>

          <section className={styles.stack} id="stack">
            <h2>{t('profile.stackLabel')}</h2>
            <dl>
              {stack.map((layer, i) => (
                <div key={layer}>
                  <dt>{t(`profile.layers.${i}`)}</dt>
                  <dd>{layer}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <footer className={styles.contacts} id="contacts">
          <h2>{t('palette.contacts')}</h2>
          {site.email && <a href={`mailto:${site.email}`}>{site.email} <ArrowIcon direction="up-right" /></a>}
          {site.telegram && <a href={`https://t.me/${site.telegram}`} target="_blank" rel="noopener noreferrer">Telegram <ArrowIcon direction="up-right" /></a>}
          <a href={contacts.habr} target="_blank" rel="noopener noreferrer">{t('palette.habr')} <ArrowIcon direction="up-right" /></a>
        </footer>
      </article>
    </PageTransition>
  );
}

