import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';

// shortcut: published CMS media is unreachable here; rebuild from live records when database access returns.
const root = path.resolve(import.meta.dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const contacts = JSON.parse(read('src/lib/contacts.json'));
const seed = read('src/payload/seed.ts');
const engineering = read('src/lib/project-engineering.ts');
const projects = vm.runInNewContext(seed.match(/const PROJECTS: ProjectSeed\[\] = (\[[\s\S]*?\]);\s*export async function seed/)[1]);
const cases = JSON.parse(read('src/lib/cases.json'));
const titles = Object.fromEntries(['ru', 'en'].map(locale => [locale, JSON.parse(read(`messages/${locale}.json`)).gallery.projects]));
const order = Object.keys(cases);
projects.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
const diagrams = vm.runInNewContext(`const augustSources = ${engineering.match(/const augustSources = (\[[\s\S]*?\]);/)[1]}; const aiSources = ${engineering.match(/const aiSources = (\[[\s\S]*?\]);/)[1]}; (${engineering.match(/export const projectEngineering:[\s\S]*?= (\{[\s\S]*\});\s*$/)[1]})`);
const outDir = path.join(root, 'screenshots');
fs.mkdirSync(outDir, { recursive: true });

const fonts = {
  displayCyr: 'a75ce821379f33b0.p.woff2', displayLat: 'a27a6b96f767126b.p.woff2',
  textCyr: 'ffe0837c71e69159-s.p.woff2', textLat: '401f9db361b6e189-s.p.woff2',
  monoCyr: 'f11589fe773c9f21-s.woff2', monoLat: '9ae8a6594e58fd44-s.woff2',
};
const fontUrl = name => pathToFileURL(path.join(root, 'scripts/portfolio-fonts', fonts[name])).href;
const portrait = pathToFileURL(path.join(root, 'public/images/portrait-front.png')).href;
const mark = pathToFileURL(path.join(root, 'public/brand/zerofour-mark.svg')).href;
const projectImages = { 'avgust-promo': 'august.webp', 'construction-sites': 'sdstroy.webp' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const copy = {
  ru: {
    name: 'Даниил Андреев', role: 'Frontend Engineer', edition: 'Инженерное портфолио / 2026',
    coverLead: 'Сканер паспорта в браузере и очередь генерации изображений.',
    coverNote: 'React · Next.js · Node.js · WebSocket · ActiveMQ',
    profile: 'Обо мне', profileTitle: 'За что я отвечал в команде',
    profileBody: 'С июля 2022 по октябрь 2026 работал в New Narrative. В студии нас было двое на фронтенде. Вместе с командой выбирал стек и проектировал архитектуру приложений.',
    profileTeam: 'Для сервиса генерации изображений сделал интерфейс очереди и подключил ComfyUI на сервере. С коллегой настроил передачу статусов по WebSocket. После запуска промоигры разбирал обращения игроков.',
    scope: 'Шесть проектов / шесть разных инженерных задач', index: 'Содержание',
    case: 'Кейс', objective: 'Задача продукта', responsibility: 'Моя работа',
    architecture: 'Как устроено', challenge: 'Инженерный нюанс', result: 'Результат',
    stack: 'Технологии', source: 'Кейс на сайте ↗', nda: 'Без публичных материалов · NDA',
    links: 'Связаться', contact: 'Ищете frontend-инженера в команду?',
    contactBody: 'Рассматриваю предложения о работе frontend-инженером.',
  },
  en: {
    name: 'Daniil Andreev', role: 'Frontend Engineer', edition: 'Engineering portfolio / 2026',
    coverLead: 'A browser passport scanner and an image generation queue.',
    coverNote: 'React · Next.js · Node.js · WebSocket · ActiveMQ',
    profile: 'About me', profileTitle: 'My role on the team',
    profileBody: 'From July 2022 to October 2026 I was one of two frontend engineers at New Narrative. I helped the team choose our stack and design the application architecture.',
    profileTeam: 'I built the image generation queue UI and integrated ComfyUI on the server. A teammate and I implemented WebSocket status updates. On a retail game I also investigated player reports after launch.',
    scope: 'Six projects / six engineering problems', index: 'Contents',
    case: 'Case', objective: 'Product objective', responsibility: 'My contribution',
    architecture: 'How it works', challenge: 'Engineering detail', result: 'Result',
    stack: 'Technology', source: 'Case on website ↗', nda: 'No public materials · NDA',
    links: 'Get in touch', contact: 'Hiring a frontend engineer for your team?',
    contactBody: 'I am open to frontend engineering roles.',
  },
};

const css = `
@font-face{font-family:Science;src:url('${fontUrl('displayCyr')}');unicode-range:U+0400-052F,U+2116;font-weight:100 900}
@font-face{font-family:Science;src:url('${fontUrl('displayLat')}');unicode-range:U+0000-03FF;font-weight:100 900}
@font-face{font-family:Golos;src:url('${fontUrl('textCyr')}');unicode-range:U+0400-052F,U+2116;font-weight:400 900}
@font-face{font-family:Golos;src:url('${fontUrl('textLat')}');unicode-range:U+0000-03FF;font-weight:400 900}
@font-face{font-family:Martian;src:url('${fontUrl('monoCyr')}');unicode-range:U+0400-052F,U+2116;font-weight:100 800}
@font-face{font-family:Martian;src:url('${fontUrl('monoLat')}');unicode-range:U+0000-03FF;font-weight:100 800}
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#f4f3ee;color:#14140f}body{font-family:Golos,Arial,sans-serif}a{color:inherit;text-decoration:none;border-bottom:1px solid currentColor}a:hover{color:#b83700}.page{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page;padding:17mm 17mm 16mm;background:#f4f3ee}.page:last-child{break-after:auto}.eyebrow,.folio,.micro,.label,.tech,.case-no{font-family:Martian,monospace;font-size:8.2pt;letter-spacing:.04em;text-transform:uppercase}.page-head{display:flex;justify-content:space-between;align-items:start;border-top:.4mm solid #14140f;padding-top:4mm}.folio{position:absolute;bottom:11mm;left:17mm;right:17mm;display:flex;justify-content:space-between;border-top:.25mm solid #b9b6ab;padding-top:3mm;color:#6b6960}.accent{color:#b83700}.cover{background:#171514;color:#eee9df;padding:0;display:flex}.cover-photo{position:absolute;right:0;top:0;height:100%;width:61%;object-fit:cover;object-position:50% 13%;filter:grayscale(100%) contrast(1.06)}.cover:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#171514 0%,#171514 25%,transparent 66%)}.cover-content{position:relative;z-index:1;padding:17mm;width:100%;display:flex;flex-direction:column;height:100%}.cover .page-head{border-color:#eee9df}.cover h1{font:760 69pt/.82 Science,Arial Narrow,sans-serif;letter-spacing:-.055em;margin:42mm 0 0;max-width:170mm}.cover h1 span{display:block}.cover .cover-role{font:540 25pt/1 Science,sans-serif;letter-spacing:-.02em;color:#f15b3a;margin-top:10mm}.cover-lead{font:500 22pt/1.2 Science,sans-serif;max-width:115mm;margin:auto 0 5mm}.cover-note{font-size:10pt;max-width:110mm;color:#b5afa6}.cover-bottom{display:flex;justify-content:space-between;border-top:1px solid #777169;padding-top:4mm;margin-top:17mm;color:#b5afa6}.cover-bottom img{width:11mm;height:11mm;filter:invert(1)}.intro-title{font:650 42pt/.98 Science,sans-serif;letter-spacing:-.04em;max-width:160mm;margin:15mm 0 9mm}.intro-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:13mm;border-top:.25mm solid #b9b6ab;padding-top:6mm}.intro-grid p{font-size:12.5pt;line-height:1.45;margin:0 0 6mm}.intro-stamp{font:650 75pt/.8 Science,sans-serif;color:#b83700;margin:10mm 0 0}.index-title{font:570 18pt Science,sans-serif;margin:13mm 0 4mm}.index-list{display:grid;grid-template-columns:1fr 1fr;column-gap:10mm}.index-row{display:flex;justify-content:space-between;gap:4mm;border-top:.25mm solid #b9b6ab;padding:4mm 0;font:530 12pt/1.15 Science,sans-serif}.index-row span{font:8pt Martian,monospace;color:#6b6960}.intro-contact{position:absolute;bottom:27mm;right:17mm;font-size:9.5pt}.case-page{background:#f4f3ee}.case-page:nth-of-type(3n){background:#eceae2}.case-header{display:grid;grid-template-columns:1fr auto;gap:5mm;align-items:end;margin:12mm 0 5mm}.case-header h2{font:700 36pt/.95 Science,sans-serif;letter-spacing:-.035em;margin:0;max-width:160mm}.case-no{font-size:17pt;color:#b83700;align-self:start}.client{font:9pt Martian,monospace;color:#6b6960;margin:0 0 7mm}.case-summary{font:540 15pt/1.15 Science,sans-serif;max-width:168mm;margin:0 0 9mm}.metric-band{display:flex;align-items:end;gap:9mm;border-top:.45mm solid #14140f;border-bottom:.25mm solid #b9b6ab;padding:5mm 0 4mm;min-height:29mm}.metric-value{font:700 35pt/.9 Science,sans-serif;letter-spacing:-.04em;color:#b83700;white-space:nowrap}.metric-label{font:9pt/1.3 Golos,sans-serif;max-width:50mm}.case-page.multi .metric-band{gap:5mm}.case-page.multi .metric-value{font-size:23pt}.diagram{margin-top:8mm}.diagram-title{display:flex;justify-content:space-between;border-bottom:.25mm solid #14140f;padding-bottom:2mm;margin-bottom:3mm}.flow{display:grid;grid-template-columns:repeat(4,1fr);gap:0;min-height:53mm}.flow-step{position:relative;border-right:.25mm solid #b9b6ab;padding:3mm 4mm 0 0;margin-right:4mm}.flow-step:last-child{border-right:0;margin-right:0}.flow-step b{display:block;font:620 15pt/1 Science,sans-serif;margin:4mm 0 3mm}.flow-step p{font:9pt/1.32 Golos,sans-serif;margin:0;color:#3a3933}.flow-num{font:8pt Martian,monospace;color:#b83700}.case-bottom{display:grid;grid-template-columns:1fr 1fr;gap:12mm;margin-top:9mm}.case-bottom section{border-top:.25mm solid #14140f;padding-top:3mm}.label{display:block;color:#6b6960;margin-bottom:3mm}.case-bottom p,.case-bottom li{font:10pt/1.36 Golos,sans-serif;margin:0 0 3mm}.case-bottom ul{margin:0;padding-left:4mm}.tech{border-top:.25mm solid #b9b6ab;padding-top:3mm;margin-top:5mm;text-transform:none;color:#3a3933;line-height:1.4}.case-links{display:flex;justify-content:space-between;gap:6mm;margin-top:5mm;font:8.5pt Martian,monospace}.case-page.alt .case-header h2{font-size:33pt}.case-page.alt .diagram{background:#14140f;color:#f4f3ee;padding:5mm 5mm 4mm;margin-left:-5mm;margin-right:-5mm}.case-page.alt .diagram-title{border-color:#777169}.case-page.alt .flow-step{border-color:#514b46}.case-page.alt .flow-step p{color:#d9d7ce}.case-page.alt .flow-num{color:#f15b3a}.case-page.alt .diagram{margin-top:7mm}.case-page.compact .case-bottom{margin-top:6mm}.closing{background:#171514;color:#eee9df}.closing .page-head{border-color:#eee9df}.closing h2{font:720 51pt/.92 Science,sans-serif;letter-spacing:-.04em;margin:31mm 0 8mm;max-width:165mm}.closing .contact-body{font:15pt/1.4 Golos,sans-serif;max-width:115mm}.contact-links{margin-top:26mm;display:grid;grid-template-columns:1fr 1fr;gap:10mm}.contact-links a{font:520 16pt Science,sans-serif;padding:5mm 0;border-top:1px solid #777169;border-bottom:0}.closing .folio{border-color:#777169;color:#b5afa6}@media screen{.page{margin:8mm auto;box-shadow:0 4mm 16mm #0002}}@media print{html,body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
.cover:after{display:none}.objective-label{margin:0 0 2mm}.metric-note{font:7.5pt/1.3 Golos,sans-serif;color:#6b6960;margin:1.5mm 0 -3mm}.final-contact{position:absolute;bottom:27mm;left:17mm;right:17mm;border-top:.4mm solid #14140f;padding-top:4mm;display:flex;justify-content:space-between;gap:9mm;align-items:end}.final-contact strong{font:560 18pt Science,sans-serif}.final-contact a{font:9pt Martian,monospace;white-space:nowrap}.case-page .case-header{margin-top:7mm}.case-page .case-summary{margin-bottom:5mm;font-family:Golos,Arial,sans-serif;line-height:1.2}.case-page .metric-band{min-height:22mm;padding:3mm 0}.case-page .diagram{margin-top:5mm}.case-page .flow{min-height:44mm}.case-page .flow-step p{font-size:8.4pt;line-height:1.25}.case-page .case-bottom{margin-top:6mm}.case-page .case-bottom li,.case-page .case-bottom p{font-size:9.3pt;line-height:1.3;margin-bottom:2mm}.visual-grid{display:grid;grid-template-columns:1.55fr .75fr;gap:4mm;align-items:stretch}.visual-grid.reverse{grid-template-columns:.75fr 1.55fr}.visual-grid.reverse img{order:2;height:48mm}.visual-grid img{display:block;width:100%;height:55mm;object-fit:cover;border:.25mm solid #b9b6ab}.visual-steps{display:grid;grid-auto-rows:1fr}.visual-step{display:flex;align-items:center;gap:2mm;border-top:.25mm solid #b9b6ab;padding:1mm 0}.visual-step:last-child{border-bottom:.25mm solid #b9b6ab}.visual-step b{font:580 11pt/1.1 Science,sans-serif}.case-page.alt .visual-step{border-color:#514b46}
.case-page.compact .case-bottom{grid-template-columns:1.55fr 1fr;gap:7mm}.case-page.compact .case-bottom li{margin-bottom:1mm}
`;

function footer(number, title) { return `<footer class="folio"><span>ZEROFOUR / ${esc(title)}</span><span>${String(number).padStart(2, '0')} / 08</span></footer>`; }
function casePage(project, locale, index) {
  const c = copy[locale], e = diagrams[project.slug]?.[locale];
  const study = cases[project.slug][locale];
  const nodes = e?.nodes ?? (locale === 'ru' ? ['SSR', 'Формы', 'Аналитика', 'Домены'] : ['SSR', 'Forms', 'Analytics', 'Domains']).map(label => ({ label }));
  const metrics = study.metrics ?? project.metrics.map(item => ({ value: item.value[locale], label: item.label[locale] }));
  const source = !project.nda ? e?.sources?.[0] : undefined;
  const picture = projectImages[project.slug];
  return `<article class="page case-page ${index % 2 ? 'alt' : ''} ${project.slug === 'retail-promo-game' ? 'multi' : ''} ${project.slug === 'state-education-site' ? 'compact' : ''}">
    <div class="page-head"><span class="eyebrow">${esc(c.edition)}</span><span class="eyebrow">${esc(c.case)} / ${String(index + 1).padStart(2, '0')}</span></div>
    <div class="case-header"><h2>${esc(project.title[locale])}</h2><span class="case-no">0${index + 1}</span></div>
    <p class="client">${esc(project.client[locale])} / ${esc(study.role ?? project.role[locale])}${project.nda ? ' / NDA' : ''}</p>
    <span class="label objective-label">${esc(c.objective)}</span><p class="case-summary">${esc(study.summary)}</p>
    ${metrics.length ? `<div class="metric-band">${metrics.map(metric => `<strong class="metric-value">${esc(metric.value)}</strong><span class="metric-label">${esc(metric.label)}</span>`).join('')}</div>` : ''}
    <div class="diagram"><div class="diagram-title"><span class="label">${esc(c.architecture)}</span><span class="micro">${esc(e?.title || project.title[locale])}</span></div>${picture ? `<div class="visual-grid ${project.slug === 'construction-sites' ? 'reverse' : ''}"><img src="${pathToFileURL(path.join(root, 'scripts/portfolio-assets', picture)).href}" alt="${esc(project.title[locale])}"><div class="visual-steps">${nodes.slice(0,4).map((node,i) => `<div class="visual-step"><span class="flow-num">0${i + 1}</span><b>${esc(node.label)}</b></div>`).join('')}</div></div>` : `<div class="flow">${nodes.slice(0,4).map((node,i) => `<div class="flow-step"><span class="flow-num">0${i + 1} →</span><b>${esc(node.label)}</b><p>${esc(node.detail)}</p></div>`).join('')}</div>`}</div>
    <div class="case-bottom"><section><span class="label">${esc(c.responsibility)}</span><ul>${study.highlights.map(text => `<li>${esc(text)}</li>`).join('')}</ul></section><section><span class="label">${esc(study.heading)}</span><p>${esc(study.detail)}</p><div class="tech"><b>${esc(c.stack)} / </b>${esc(project.stack.join(' · '))}</div><div class="case-links">${source ? `<a href="${esc(source.url)}">${esc(source.label)} ↗</a>` : project.nda ? `<span>${esc(c.nda)}</span>` : ''}${project.liveUrl ? `<a href="${esc(project.liveUrl)}">${esc(project.liveUrl.replace(/^https?:\/\//,''))} ↗</a>` : ''}</div></section></div>
    ${footer(index + 3, project.title[locale])}</article>`;
}

for (const locale of ['ru', 'en']) {
  const c = copy[locale];
  for (const project of projects) project.title[locale] = titles[locale][project.slug]?.title ?? project.title[locale];
  const cover = `<section class="page cover"><img class="cover-photo" src="${portrait}" alt=""><div class="cover-content"><div class="page-head"><span class="eyebrow">ZEROFOUR®</span><span class="eyebrow">${esc(c.edition)}</span></div><h1><span>${locale === 'ru' ? 'Даниил' : 'Daniil'}</span><span>${locale === 'ru' ? 'Андреев' : 'Andreev'}</span></h1><div class="cover-role">${esc(c.role)}</div><p class="cover-lead">${esc(c.coverLead)}</p><p class="cover-note">${esc(c.coverNote)}</p><div class="cover-bottom"><span>МОСКВА / MOSCOW · UTC+3</span><img src="${mark}" alt=""><span>01 / 08</span></div></div></section>`;
  const intro = `<section class="page"><div class="page-head"><span class="eyebrow">ZEROFOUR / ${esc(c.profile)}</span><span class="eyebrow">02 / 08</span></div><h2 class="intro-title">${esc(c.profileTitle)}</h2><div class="intro-grid"><div><p>${esc(c.profileBody)}</p><p>${esc(c.profileTeam)}</p></div><div><div class="intro-stamp">06</div><p class="micro">${esc(c.scope)}</p></div></div><h3 class="index-title">${esc(c.index)}</h3><div class="index-list">${projects.map((project,i)=>`<div class="index-row">${esc(project.title[locale])}<span>${String(i + 3).padStart(2,'0')}</span></div>`).join('')}</div><div class="intro-contact"><a href="mailto:${contacts.email}">${contacts.email}</a> · <a href="https://t.me/zeroandreev">Telegram ↗</a> · <a href="${contacts.habr}">${locale === 'ru' ? 'Хабр' : 'Habr'} ↗</a></div>${footer(2,c.profile)}</section>`;
  const pages = projects.map((p,i)=>casePage(p,locale,i)).join('');
  const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${esc(c.name)} — ${esc(c.edition)}</title><style>${css}</style></head><body>${cover}${intro}${pages}<script>const page = new URLSearchParams(location.search).get('page'); if (page) [...document.querySelectorAll('.page')].forEach((el,i) => { if (i+1 !== Number(page)) el.remove(); }); document.fonts.ready.then(()=>document.body.dataset.ready='true')</script></body></html>`;
  fs.writeFileSync(path.join(outDir, `engineering-portfolio-${locale}.html`), html);
}
