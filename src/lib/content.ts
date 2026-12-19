import 'server-only';
import { getTranslations } from 'next-intl/server';
import contacts from './contacts.json';
import { caseCopy, projectOrder } from './case-translations';
import { cache } from 'react';
import config from '@payload-config';
import { getPayload } from 'payload';
import type { Locale } from '@/i18n/routing';

import type { Project, SiteContent } from './content-types';
export type { MediaDoc, Fact, SiteContent, Project } from './content-types';
export { asMedia, asImageMedia } from './content-types';

const payload = cache(() => getPayload({ config }));

export const getSite = cache(async (locale: Locale): Promise<SiteContent> => {
  const p = await payload();
  const site = (await p.findGlobal({ slug: 'site', locale, depth: 1 })) as unknown as SiteContent;
  const t = await getTranslations({ locale });
  // Keep later CMS edits while upgrading the original published copy.
  if (!site.email || site.email === 'itszerofourx@gmail.com') site.email = contacts.email;
  if (['Frontend-разработчик', 'Frontend Developer'].includes(site.role)) {
    site.role = 'Frontend Engineer';
    site.lead = t('hero.leadDefault');
  }
  if (site.cta === 'Смотреть работы' || site.cta === 'See the work') site.cta = t('hero.cases');
  site.seoTitle = site.seoTitle?.replace(/Frontend(-разработчик| Developer)/, site.role);
  if (!site.seoTitle || site.seoTitle === `${site.name} — ${site.role} · ZeroFour`) {
    site.seoTitle = t('seo.title', { name: site.name, role: site.role });
  }
  if (!site.seoDescription || site.seoDescription === t('hero.leadDefault') ||
    /^(Фронтенд на React и Next.js для продуктов|React and Next.js frontends for products)/.test(site.seoDescription)) {
    site.seoDescription = t('seo.description');
  }
  const profile = site.profile;
  if (profile) {
    if (/^(Я frontend-разработчик из Москвы|I’m a frontend developer based in Moscow)/.test(profile.intro ?? '')) profile.intro = t('profile.intro');
    if (/^(В студии был|Вместе с командой выбирал|I was one of two frontend developers).*(VPS|VPS servers)\.$/.test(profile.body ?? '')) profile.body = t('profile.body');
    if (/^(Больше всего люблю сложные задачи во фронтенде|I especially enjoy complex frontend problems)/.test(profile.focus ?? '')) profile.focus = t('profile.focusText');
    if (/^(С дизайнерами согласовывал|I worked through layouts)/.test(profile.team ?? '')) profile.team = t('profile.teamText');
    const job = profile.experience?.[0];
    if (job?.title.includes('New Narrative')) {
      job.title = job.title.replace(/Frontend(-разработчик| Developer)/, site.role);
      job.text = job.text?.replace(/ (Все изменения вносил через pull request|Changes went through pull requests)[\s\S]*$/, '');
    }
  }
  return site;
});

export const getProjects = cache(async (locale: Locale): Promise<Project[]> => {
  const p = await payload();
  const res = await p.find({
    collection: 'projects',
    locale,
    depth: 1,
    sort: 'order',
    limit: 0,
    draft: false,
    overrideAccess: false,
    where: { _status: { equals: 'published' } },
  });
  const projects = res.docs as unknown as Project[];
  const rank = ({ slug }: Project) => projectOrder.includes(slug) ? projectOrder.indexOf(slug) : projectOrder.length;
  return projects.sort((a, b) => rank(a) - rank(b)).map(project => caseCopy(project, locale));
});

export const getProject = cache(async (locale: Locale, slug: string): Promise<Project | null> => {
  const p = await payload();
  const res = await p.find({
    collection: 'projects', locale, depth: 1, limit: 1, draft: false, overrideAccess: false,
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
  });
  return res.docs[0] ? caseCopy(res.docs[0] as unknown as Project, locale) : null;
});

