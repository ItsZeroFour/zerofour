import type { getTranslations } from 'next-intl/server';
import { asImageMedia, type Project } from '@/lib/content-types';

export function projectPreview(project: Project, t: Awaited<ReturnType<typeof getTranslations>>) {
  const { slug, nda, title, summary, highlights, cover } = project;
  const key = `gallery.projects.${slug}`;
  const custom = t.has(`${key}.poster`);
  const media = !nda && asImageMedia(cover);
  return {
    slug, nda,
    title: custom ? t(`${key}.title`) : title,
    caption: custom ? (t.has(`${key}.caption`) ? t(`${key}.caption`) : summary) : highlights?.[0]?.text || summary,
    poster: custom ? t(`${key}.poster`) : title,
    image: custom ? `/images/work/${slug}.webp` : media ? media.sizes?.card?.url || media.url : null,
  };
}
