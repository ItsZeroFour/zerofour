import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { projectPreview } from '@/components/work/project-preview';
import { routing } from '@/i18n/routing';
import { getProject, getProjects, getSite } from '@/lib/content';
import { shareImage } from '@/lib/og/image';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  const projects = await getProjects(routing.defaultLocale);
  return projects.flatMap(({ slug }) => routing.locales.map(locale => ({ locale, slug })));
}

export async function GET(_request: Request, { params }: RouteContext<'/[locale]/work/[slug]/og.png'>) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return new Response(null, { status: 404 });
  const project = await getProject(locale, slug);
  if (!project) return new Response(null, { status: 404 });

  const [site, t] = await Promise.all([getSite(locale), getTranslations({ locale })]);
  const { title } = projectPreview(project, t);
  // Only the public gallery posters are safe to share, including for NDA cases.
  const artwork = t.has(`gallery.projects.${slug}.poster`) ? `work/${slug}.webp` : undefined;
  return shareImage(site, { title, artwork, stack: project.stack });
}
