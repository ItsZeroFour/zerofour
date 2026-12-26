'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cssMilliseconds } from '@/components/motion/css-time';
import { Mark } from '@/components/brand/Mark';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { stack } from './stack';
import styles from './About.module.css';

type Props = {
  name: string;
  city?: string | null;
  hasProjects: boolean;
  examples: string[];
  stackTitle: ReactNode;
  children: ReactNode;
};

function swing(element: HTMLElement, degrees: number) {
  const css = getComputedStyle(element);
  const duration = cssMilliseconds(css.getPropertyValue('--dur-scene'));
  if (!duration) return;
  const easing = css.getPropertyValue('--ease-in-out');
  return element.animate([1, -.4, .16, -.06, 0].map(amount => ({
    transform: `rotate(${amount * degrees}deg)`,
    easing,
  })), { duration });
}

export function About({ name, city, hasProjects, examples, stackTitle, children }: Props) {
  const t = useTranslations('profile');
  const cover = useTranslations('portrait');
  const gallery = useTranslations('gallery.projects');
  const section = useRef<HTMLElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const motion = useRef<Animation | undefined>(undefined);
  const drag = useRef({ id: -1, x: 0, angle: 0, initial: 0, travel: 1, moved: false });
  const [back, setBack] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  function showSide(stackSide: boolean) {
    setPreview(null);
    setBack(stackSide);
    const hash = stackSide ? '#stack' : '#about';
    if (location.hash !== hash || !history.state) history.replaceState(history.state, '', hash);
  }

  useEffect(() => {
    const host = section.current!;
    const showStack = () => {
      if (location.hash === '#stack' || location.hash === '#about') {
        showSide(location.hash === '#stack');
      }
    };
    showStack();
    window.addEventListener('hashchange', showStack);
    let entered = false;
    const observer = new IntersectionObserver(([entry]) => {
      host.toggleAttribute('data-visible', entry.intersectionRatio >= .1);
      // Native fragment jumps leave no router state for Back from a case.
      if (entry.isIntersecting && location.hash && !history.state) history.replaceState(null, '', location.href);
      if (!entered && entry.intersectionRatio >= .25) {
        entered = true;
        if (drag.current.id === -1) motion.current = swing(badge.current!, 12);
      }
    }, { rootMargin: '-65px 0px 0px', threshold: [0, .1, .25] });
    observer.observe(host);
    return () => {
      window.removeEventListener('hashchange', showStack);
      motion.current?.cancel();
      observer.disconnect();
    };
  }, []);

  return (
    <section id="about" ref={section} className={styles.about} aria-labelledby="about-title"
      data-back={back || undefined} onFocus={event => {
        if (event.target === event.currentTarget) showSide(false);
      }}>
      <span className={styles.anchor} id="stack" tabIndex={-1} onFocus={() => {
        showSide(true);
        document.getElementById('about-title')?.focus({ preventScroll: true });
      }} />
      <h2 className={styles.title} id="about-title" tabIndex={-1}>
        <span className="visually-hidden">{t(back ? 'stackLabel' : 'label')}</span>
        <span className={styles.words} aria-hidden="true">{children}</span>
        <span className={styles.words} aria-hidden="true">{stackTitle}</span>
      </h2>
      <button type="button" className={styles.handle} aria-controls="profile-story"
        onClick={event => {
          if (event.detail && event.target === badge.current && drag.current.moved) return;
          showSide(!back);
        }}>
        <span className={styles.rig} ref={badge} aria-hidden="true" data-preview={preview || undefined}
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary) return;
            const target = event.currentTarget;
            const travel = target.clientWidth;
            const matrix = new DOMMatrixReadOnly(getComputedStyle(target).transform);
            const angle = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
            motion.current?.cancel();
            target.style.transform = `rotate(${angle}deg)`;
            drag.current = { id: event.pointerId, x: event.clientX, angle, initial: angle, travel, moved: false };
            target.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            const gesture = drag.current;
            if (gesture.id !== event.pointerId) return;
            const delta = event.clientX - gesture.x;
            if (!gesture.moved && Math.abs(delta) < 5) return;
            gesture.moved = true;
            gesture.angle = Math.max(-28, Math.min(24, gesture.initial - delta * 50 / gesture.travel));
            event.currentTarget.style.transform = `rotate(${gesture.angle}deg)`;
          }}
          onLostPointerCapture={event => {
            const gesture = drag.current;
            if (gesture.id !== event.pointerId) return;
            gesture.id = -1;
            event.currentTarget.style.removeProperty('transform');
            if (gesture.angle) motion.current = swing(event.currentTarget, gesture.angle);
          }}>
          <Image className={styles.strap} src="/images/lanyard.webp" width={300} height={1047} alt="" draggable={false} unoptimized />
          <span className={styles.card}>
            <span className={styles.front}>
              <span className={styles.top}>
                <Mark />
                <span className={styles.barcode} />
              </span>
              <span className={styles.photo}>
                <Image className={styles.portrait} src="/images/pass-photo.webp" width={880} height={1320} alt="" draggable={false} unoptimized />
                <svg className={styles.signature} viewBox="0 0 640 274" fill="none">
                  <path d="M37 181C-8 168 126 78 257 51C368 28 359 73 264 130C218 157 137 184 107 181C76 178 245 88 289 68C344 43 202 205 218 198C254 182 354 41 402 21C438 6 288 228 327 187C356 157 415 105 424 114C429 118 396 158 410 151C432 141 462 102 466 112C468 116 452 140 469 133L532 106M106 253Q379 160 604 133L558 149" />
                </svg>
                {examples.map(slug => (
                  <Image key={slug} className={styles.print} data-selected={preview === slug || undefined}
                    src={`/images/work/${slug}.webp`} width={550} height={688} alt="" draggable={false} unoptimized />
                ))}
              </span>
              <span className={styles.identity} key={preview}>
                <strong>{preview ? t(`examples.${preview}`) : name}</strong>
                <span>{preview ? gallery(`${preview}.title`) : 'Frontend Engineer'}</span>
                {!preview && city && <span>{city}</span>}
              </span>
              <span className={styles.seal}>
                <svg viewBox="0 0 40 40">
                  {Array.from({ length: 6 }, (_, index) => (
                    <path key={index} d="M20 0V40" stroke="currentColor" strokeWidth="4.3" transform={`rotate(${index * 30} 20 20)`} />
                  ))}
                </svg>
              </span>
            </span>
            <span className={styles.reverse}>
              <span className={styles.top}><Mark /><span className={styles.barcode} /></span>
              <Image src="/images/pass-heart.webp" width={780} height={780} alt="" draggable={false} unoptimized />
              <span>React / Next.js / TypeScript</span>
            </span>
          </span>
        </span>
        <span className={styles.hint}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M3 11a9 9 0 0 1 15.6-5L21 9m0-6v6h-6m6 4a9 9 0 0 1-15.6 5L3 15m6 0H3v6" />
          </svg>
          <span aria-hidden={back}>{t('flip')}</span>
          <span aria-hidden={!back}>{t('back')}</span>
        </span>
      </button>
      <div className={styles.story} id="profile-story" aria-live="polite">
        <div className={styles.bio} inert={back}>
          <div>
            <span className="visually-hidden">{name} {city}</span>
            <p className={styles.lead}>{t('intro')}</p>
            <p className={styles.body}>{t('aboutTeam')}</p>
          </div>
          {examples.length > 0 && (
            <ul className={styles.projects}>
              {examples.map(slug => (
                <li key={slug}>
                  <Link href={`/work/${slug}`} prefetch={false}
                    onPointerEnter={event => { if (event.pointerType === 'mouse') setPreview(slug); }}
                    onPointerLeave={() => setPreview(null)}
                    onFocus={() => setPreview(slug)} onBlur={() => setPreview(null)}>
                    <Image src={`/images/work/${slug}.webp`} width={550} height={688} alt="" unoptimized />
                    {t(`examples.${slug}`)}
                    <ArrowIcon direction="up-right" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <dl className={styles.stack} inert={!back}>
          {stack.map((items, i) => (
            <div key={items}>
              <dt>{t(`layers.${i}`)}</dt>
              <dd>{items}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={styles.actions}>
        <a className={styles.contact} href="#contacts">{cover('contact')} <ArrowIcon direction="down-right" /></a>
        <a className={styles.experience} href="#experience">{t('experienceLabel')} <ArrowIcon direction="down" /></a>
        {hasProjects && <a className={styles.all} href="#work">{t('technicalCases')}</a>}
      </div>
    </section>
  );
}
