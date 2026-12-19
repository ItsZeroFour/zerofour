'use client';

import Image from 'next/image';
import { flushSync } from 'react-dom';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Poster } from './Poster';
import styles from './WorkGallery.module.css';

type Entry = {
  slug: string;
  nda?: boolean | null;
  title: string;
  caption: string;
  poster: string;
  image?: string | null;
};

const number = (value: number) => String(value).padStart(2, '0');

export function WorkGallery({ projects, pdf }: { projects: Entry[]; pdf: string }) {
  const t = useTranslations('gallery');
  const work = useTranslations('work');
  const [list, setList] = useState(false);
  const [selected, setIndex] = useState(0);
  const gallery = useRef<HTMLDivElement>(null);
  const drag = useRef({ id: -1, start: 0, moved: false, step: 1 });
  const center = useRef<HTMLAnchorElement>(null);
  const count = projects.length;
  const index = selected % count;
  const active = projects[index];
  const distance = (i: number) => (i - index + count + Math.floor(count / 2)) % count - Math.floor(count / 2);
  const cover = (i: number) => `poster-${distance(i) + 2}`;
  function changeLayout(toList: boolean) {
    if (list === toList) return;
    if (!document.startViewTransition || !CSS.supports('selector(:active-view-transition-type(index))') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setList(toList);
      return;
    }
    document.startViewTransition({
      types: [toList ? 'index' : 'posters'],
      update: () => flushSync(() => setList(toList)),
    });
  }
  const step = (by: number) => setIndex(i => (i + by + count) % count);

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current.id !== event.pointerId) return;
    const dx = event.clientX - drag.current.start;
    if (event.type === 'pointerup' && Math.abs(dx) > 32) step(dx < 0 ? 1 : -1);
    drag.current.id = -1;
    delete event.currentTarget.dataset.dragging;
    event.currentTarget.style.removeProperty('--drag');
  }

  useEffect(() => {
    const section = gallery.current?.closest('section');
    if (!section) return;
    let dealt = false;
    const observer = new IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-visible', entry.isIntersecting);
      if (!dealt && entry.intersectionRatio >= .2) {
        dealt = true;
        section.setAttribute('data-deal', '');
      }
    }, { rootMargin: '-65px 0px 0px', threshold: [0, .2] });
    observer.observe(section);
    const showArchive = () => {
      if (location.hash === '#archive') setList(true);
    };
    showArchive();
    window.addEventListener('hashchange', showArchive);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', showArchive);
    };
  }, []);

  useEffect(() => {
    if (list && location.hash === '#archive') gallery.current?.closest('section')?.scrollIntoView();
  }, [list]);

  return (
    <div className={styles.gallery} ref={gallery} data-list={list || undefined}
      onAnimationEnd={event => event.currentTarget.closest('section')?.removeAttribute('data-deal')}
      onKeyDown={event => {
        if (list || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
          if (event.target === center.current) requestAnimationFrame(() => center.current?.focus({ preventScroll: true }));
        }
      }}>
      {!list && <>
        <div className={styles.stage}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0 || count < 2) return;
            const spread = Number(getComputedStyle(event.currentTarget).getPropertyValue('--spread'));
            drag.current = { id: event.pointerId, start: event.clientX, moved: false, step: center.current!.clientWidth * spread };
            (event.target as Element).setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            if (drag.current.id !== event.pointerId) return;
            const x = event.clientX - drag.current.start;
            if (Math.abs(x) < 6 && !drag.current.moved) return;
            drag.current.moved = true;
            const stage = event.currentTarget;
            const width = drag.current.step;
            stage.dataset.dragging = '';
            stage.style.setProperty('--drag', String(Math.max(-1, Math.min(1, x / width))));
          }}
          onPointerUp={endDrag}
          onLostPointerCapture={endDrag}
          onClickCapture={event => {
            if (event.detail && drag.current.moved) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}>
          {projects.map((project, i) => {
            const offset = distance(i);
            if (Math.abs(offset) > 3) return null;
            return (
              <div key={project.slug} className={styles.slot}
                style={{ '--offset': offset, '--cover': cover(i), zIndex: 4 - Math.abs(offset) } as CSSProperties}
                inert={Math.abs(offset) > 2}>
                <Poster project={project} />
                {offset === 0
                  ? <Link ref={center} draggable={false} href={`/work/${project.slug}`} aria-label={t('view', { title: project.title })}><ArrowIcon direction="up-right" /></Link>
                  : <button type="button" tabIndex={-1} aria-label={t('select', { title: project.title })} onClick={() => setIndex(i)} />}
              </div>
            );
          })}
        </div>
        {count > 1 && <div className={styles.pager}>
          <button type="button" aria-label={t('prev')} onClick={() => step(-1)}><ArrowIcon direction="down" /></button>
          <span>{number(index + 1)} <span>/ {number(count)}</span></span>
          <button type="button" aria-label={t('next')} onClick={() => step(1)}><ArrowIcon direction="down" /></button>
        </div>}
        <div className={styles.info} aria-live="polite" aria-atomic="true">
          <h3>{active.title}{active.nda && <sup> NDA</sup>}</h3>
          <p>{active.caption}</p>
        </div>
        <Link className={styles.open} href={`/work/${active.slug}`}>{t('read')} <ArrowIcon direction="up-right" /></Link>
      </>}
      <div className={styles.mode} role="group" aria-label={t('mode')}>
        <button type="button" aria-pressed={!list} onClick={() => changeLayout(false)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M7 3h10v18H7zM4 5 1 6l2 13h1M20 5l3 1-2 13h-1" />
          </svg>{t('posters')}
        </button>
        <button type="button" aria-pressed={list} onClick={() => changeLayout(true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M2 5h3m3 0h14M2 12h3m3 0h14M2 19h3m3 0h14" />
          </svg>{t('list')}
        </button>
      </div>
      <a className={styles.pdf} href={pdf} download>{work('downloadPortfolio')} <ArrowIcon direction="down" /></a>
      <ol className={styles.archive} id="archive" aria-label={work('archive')}>
        {projects.map((p, i) => (
          <li key={p.slug} style={{ '--cover': cover(i) } as CSSProperties}>
            <Link href={`/work/${p.slug}`} prefetch={false}>
              <span>{number(i + 1)}</span>
              {p.image ? <Image alt="" src={p.image} width={55} height={69} unoptimized /> : <span />}
              <strong>{p.title}{p.nda && <sup> NDA</sup>}</strong>
              <span>{p.caption}</span>
              <ArrowIcon direction="up-right" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
