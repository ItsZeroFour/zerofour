import 'server-only';
import type { Locale } from '@/i18n/routing';
import type { Project } from './content-types';
import cases from './cases.json';

// The curated case studies and the downloadable portfolio share one editorial order.
export const projectOrder = Object.keys(cases);

export function caseCopy(project: Project, locale: Locale): Project {
  const { slug } = project;
  if (!Object.hasOwn(cases, slug)) return project;
  const copy = cases[slug as keyof typeof cases][locale];
  return {
    ...project,
    year: 'year' in copy ? copy.year : project.year,
    role: 'role' in copy ? copy.role : project.role,
    metrics: 'metrics' in copy ? copy.metrics : project.metrics,
    migration: 'migration' in copy ? copy.migration : undefined,
    summary: copy.summary,
    highlights: copy.highlights.map(text => ({ text })),
    challenge: null,
    decision: null,
    outcome: null,
    stages: null,
    detail: 'heading' in copy ? { heading: copy.heading, text: copy.detail } : null,
  };
}
