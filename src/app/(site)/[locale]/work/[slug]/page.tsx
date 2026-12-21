import type { Metadata } from 'next';
import Image from 'next/image';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { asImageMedia, getProjects, getSite, type Project } from '@/lib/content';
import { EngineeringDiagram } from '@/components/work/EngineeringDiagram';
import { projectEngineering } from '@/lib/project-engineering';
import { Poster } from '@/components/work/Poster';
import { projectPreview } from '@/components/work/project-preview';
import { localScreens } from '@/components/work/local-screens';
import { ProjectLens } from '@/components/work/ProjectLens';
import { Mark } from '@/components/brand/Mark';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Contacts } from '@/components/contacts/Contacts';
import { PageTransition } from '@/components/motion/PageTransition';
import { metadataFor, projectSchema, safeJsonLd } from '@/lib/seo';
import styles from './page.module.css';

type Props = { params: Promise<{ locale: string; slug: string }> };
const number = (value: number) => String(value).padStart(2, '0');

export async function generateStaticParams() {
  const projects = await getProjects(routing.defaultLocale);
  return projects.map(({ slug }) => ({ slug }));
}

function caseContent(p: Project, t: Awaited<ReturnType<typeof getTranslations>>) {
  const preview = projectPreview(p, t);
  const cover = p.nda ? null : asImageMedia(p.cover);
  const local = cover?.url && localScreens[cover.url];
  return {
    ...p, preview, title: preview.title,
    cover: local ? { ...cover!, url: local, sizes: undefined, alt: preview.title } : cover,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const [projects, site, t] = await Promise.all([getProjects(locale), getSite(locale), getTranslations({ locale })]);
  const project = projects.find(item => item.slug === slug);
  if (!project) {
    return { title: `${t('notFound.title')} · ZeroFour`, robots: { index: false, follow: true }, alternates: null, openGraph: null, twitter: null };
  }
  return metadataFor(site, locale, caseContent(project, t));
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [projects, site, t] = await Promise.all([getProjects(locale), getSite(locale), getTranslations()]);
  const index = projects.findIndex(item => item.slug === slug);
  if (index === -1) notFound();
  const p = caseContent(projects[index], t);
  const count = projects.length;
  const next = count > 1 ? projectPreview(projects[(index + 1) % count], t) : null;
  const previous = projects[(index + count - 1) % count];
  const story = (['challenge', 'decision', 'outcome'] as const).filter(key => p[key]);
  const diagram = projectEngineering[slug]?.[locale];
  const year = p.year?.replace(/^(\d{4})\s*[-–—]\s*\1$/, '$1').replace(/[—–-]\s*$/, `— ${t('work.now')}`);
  const facts = [
    [t('work.client'), p.client],
    [t('work.years'), year],
    [t('work.role'), p.role],
    [t('work.stack'), p.stack?.join(' / ')],
  ].filter(([, value]) => value);
  const gallery = p.nda ? [] : (p.gallery ?? []).flatMap(row => {
    const media = asImageMedia(row.image);
    return media ? [{ ...row, media }] : [];
  });
  const longest = Math.max(...p.title.split(/\s+/).map(word => word.length));
  const hasDetails = Boolean(p.detail || p.cover || p.metrics?.length || story.length || p.summary !== p.preview.caption ||
    p.highlights?.length || p.stages?.length || diagram || gallery.length);

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(projectSchema(site, p, locale)) }} />
      <article className={styles.case}>
        <header className={styles.hero}>
          <nav className={styles.nav} aria-label={t('project.related')}>
            <Link href="/#work" className={styles.back}><ArrowIcon direction="down" />{t('project.back')}</Link>
            {next && <>
              <Link className={styles.previous} href={`/work/${previous.slug}`} aria-label={t('gallery.prev')}><ArrowIcon direction="down" /></Link>
              <span>{number(index + 1)} <span>/ {number(count)}</span></span>
              <Link className={styles.forward} href={`/work/${next.slug}`} aria-label={t('gallery.next')}><ArrowIcon direction="down" /></Link>
            </>}
          </nav>
          <div className={styles.intro}>
            <div className={styles.heading}>
              <h1 style={{ '--longest': longest } as React.CSSProperties}>{p.title}</h1>
              {p.nda && <span className={styles.nda}>{t('work.ndaShort')}</span>}
            </div>
            <a className={styles.album} href={hasDetails ? '#details' : undefined} aria-label={t('project.read')} tabIndex={-1}>
              <div className={styles.disc}>
                <Image src="/images/record.webp" alt="" width={1000} height={1000} unoptimized loading="eager" draggable={false} />
                <Mark className={styles.stamp} />
              </div>
              <div className={styles.sleeve}>
                <Poster project={p.preview} eager />
              </div>
            </a>
            <p className={styles.summary}>{p.preview.caption}</p>
            <div className={styles.actions}>
              {hasDetails && <a className={styles.read} href="#details">{t('project.read')} <ArrowIcon direction="down" /></a>}
              {!p.nda && p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">{t('work.live')} <ArrowIcon direction="up-right" /></a>}
              {!p.nda && p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">{t('work.repo')} <ArrowIcon direction="up-right" /></a>}
            </div>
          </div>
          {!!facts.length && <dl className={styles.meta}>
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>}
        </header>

        {hasDetails && <div id="details" className={styles.details}>
          {p.cover && <ProjectLens image={p.cover} title={p.title} />}
          {!!p.metrics?.length && <dl className={styles.metrics} aria-label={t('work.results')}>
            {p.metrics.map(m => <div key={m.id ?? m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}
          </dl>}
          {story.length ? story.map(key => (
            <section key={key} className={styles.row}>
              <h2>{t(`project.${key}`)}</h2><p>{p[key]}</p>
            </section>
          )) : p.summary !== p.preview.caption && (
            <section className={styles.row}><h2>{t('project.overview')}</h2><p>{p.summary}</p></section>
          )}
          {p.detail && <section className={styles.row}>
            <h2>{p.detail.heading}</h2><p>{p.detail.text}</p>
          </section>}
          {p.migration && <section className={styles.row}>
            <h2>{p.migration.heading}</h2>
            <ol>
              {p.migration.steps.map((step, i) => <li key={step}><span aria-hidden="true">{number(i + 1)}</span>{step}</li>)}
            </ol>
          </section>}
          {!!p.highlights?.length && <section className={styles.row}>
            <h2>{t('project.contribution')}</h2>
            <ol>
              {p.highlights.map((row, i) => <li key={row.id ?? i}><span aria-hidden="true">{number(i + 1)}</span>{row.text}</li>)}
            </ol>
          </section>}
          {!p.cover && !!p.stages?.length && <section className={styles.row}>
            <h2>{t('project.flow')}</h2>
            <ol>{p.stages.map((stage, i) => <li key={stage.id ?? i}>
              <span aria-hidden="true">{number(i + 1)}</span>
              <div><strong>{stage.title}</strong>{stage.text && <p>{stage.text}</p>}</div>
            </li>)}</ol>
          </section>}
          {diagram && <EngineeringDiagram diagram={diagram} nda={p.nda} />}
          {!!gallery.length && <section className={styles.gallery}>
            <h2>{t('project.gallery')}</h2>
            {gallery.map(row => <figure key={row.id ?? row.media.id}>
              <ProjectLens image={row.media} title={row.caption || p.title} />
              {row.caption && <figcaption>{row.caption}</figcaption>}
            </figure>)}
          </section>}
        </div>}

        {next ? <Link className={styles.next} href={`/work/${next.slug}`}>
          <div><span>{t('project.next')}</span><strong>{next.title}</strong></div>
          <div className={styles.peek}><Poster project={next} /></div>
          <ArrowIcon direction="up-right" />
        </Link> : <Link className={styles.back} href="/#work">{t('project.all')} <ArrowIcon direction="down-left" /></Link>}
      </article>
      <Contacts site={site} />
    </PageTransition>
  );
}
