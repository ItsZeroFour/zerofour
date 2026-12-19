'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Mark } from '@/components/brand/Mark';
import { cssMilliseconds } from '@/components/motion/css-time';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import styles from './VerifiedSkills.module.css';

type Certificate = { skill: string; level: string; file: string; date: string; until: string };
const number = (value: number) => String(value).padStart(2, '0');

function Shell({ file }: { file: string }) {
  return <Image src="/images/skills-disk.webp" data-shell={file} alt="" width={1254} height={1254} draggable={false} unoptimized />;
}

export function SkillDisks({ items, children }: { items: Certificate[]; children: ReactNode }) {
  const t = useTranslations('verifiedSkills');
  const section = useRef<HTMLElement>(null);
  const front = useRef<HTMLSpanElement>(null);
  const outgoing = useRef<Animation | null>(null);
  const drag = useRef({ x: 0, width: 0, swiped: false });
  const [selected, setSelected] = useState(0);
  const current = items[selected];

  function select(index: number, direction = Math.sign(index - selected)) {
    if (index === selected) return;
    setSelected(index);
    const disk = front.current!;
    outgoing.current?.cancel();
    const css = getComputedStyle(disk);
    const duration = cssMilliseconds(css.getPropertyValue('--dur-base')) + cssMilliseconds(css.getPropertyValue('--dur-fast'));
    if (!duration) return;
    const start = css.transform;
    disk.getAnimations().forEach(animation => animation.cancel());
    outgoing.current = disk.animate([
      { transform: start, zIndex: 5, opacity: 1, easing: css.getPropertyValue('--ease-in-out') },
      { transform: `perspective(70rem) translate(${-direction * 49}%, -14%) rotateY(${direction * 48}deg) rotate(${-direction * 21}deg) scale(.86)`, zIndex: 5, opacity: 1, offset: .46 },
      { zIndex: 1, offset: .47, easing: css.getPropertyValue('--ease-scene') },
      { transform: 'translate(6%,-5%) rotate(15deg) scale(.86)', zIndex: 1, opacity: 0 },
    ], { duration });
  }

  const step = (delta: number) => select((selected + delta + items.length) % items.length, delta);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.toggleAttribute('data-visible', entry.isIntersecting);
    }, { rootMargin: '-65px 0px 0px' });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="skills" ref={section} className={styles.section} aria-labelledby="skills-title">
      <h2 className={styles.title} id="skills-title">{children}</h2>
      <div className={styles.collection}
        onKeyDown={event => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            step(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}>
        <button type="button" className={styles.arrow} aria-label={t('previous')} onClick={() => step(-1)}>
          <ArrowIcon direction="up-right" />
        </button>
        <button type="button" className={styles.stack} aria-label={`${current.skill}. ${t('next')}`}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, width: event.currentTarget.clientWidth, swiped: false };
          }}
          onPointerMove={event => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const dx = (event.clientX - drag.current.x) / drag.current.width;
            event.currentTarget.style.setProperty('--drag', String(Math.max(-.12, Math.min(.12, dx))));
          }}
          onLostPointerCapture={event => event.currentTarget.style.removeProperty('--drag')}
          onPointerUp={event => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const dx = event.clientX - drag.current.x;
            if (Math.abs(dx) < 28) return;
            drag.current.swiped = true;
            step(dx < 0 ? 1 : -1);
          }}
          onClick={event => {
            if (!event.detail || !drag.current.swiped) step(1);
          }}>
          {items.map(({ file, skill, level, date }, index) => {
            const depth = (index - selected + items.length) % items.length;
            const layer = [styles.front, styles.middle, styles.back][depth] ?? styles.hidden;
            return (
              <span key={file} className={layer} ref={depth === 0 ? front : null} aria-hidden="true">
                <Shell file={file} />
                <span className={styles.label}>
                  <span className={styles.band}>
                    <Mark /> <span>{number(index + 1)} / {number(items.length)}</span>
                  </span>
                  <strong>{skill}</strong>
                  <span className={styles.level}>{level}</span>
                  <span className={styles.expiry}>{t('validUntil')} {date}</span>
                </span>
                <svg className={styles.seal} viewBox="0 0 100 100" fill="none">
                  <path fill="currentColor" d="M50 0l8 7 11-3 5 10 11 1 1 11 10 5-3 11 7 8-7 8 3 11-10 5-1 11-11 1-5 10-11-3-8 7-8-7-11 3-5-10-11-1-1-11-10-5 3-11-7-8 7-8-3-11 10-5 1-11 11-1 5-10 11 3Z" />
                  <path stroke="var(--signal)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" d="M24 50q9 5 17 20 15-28 37-41" />
                </svg>
              </span>
            );
          })}
        </button>
        <span className="visually-hidden" aria-live="polite" aria-atomic="true">
          {current.skill}, {current.level}, {t('validUntil')} {current.date}.
        </span>
        <span className={styles.count} aria-hidden="true">{number(selected + 1)} / {number(items.length)}</span>
        <button type="button" className={styles.arrow} aria-label={t('next')} onClick={() => step(1)}>
          <ArrowIcon direction="up-right" />
        </button>
      </div>
      <ol className={styles.list} aria-label={t('description')}>
        {items.map(({ skill, level, file, until, date }, index) => (
          <li key={file} data-active={index === selected || undefined}
            onPointerEnter={event => { if (event.pointerType === 'mouse') select(index); }}
            onFocus={() => select(index)}>
            <button type="button" aria-pressed={index === selected} onClick={() => select(index)}>
              <span className={styles.index} aria-hidden="true">
                {index === selected ? <ArrowIcon direction="up-right" /> : number(index + 1)}
              </span>
              <span className={styles.skill}>{skill}</span>
              <span className={styles.details} id={`skill-${file}-details`}>
                {level}
                <time dateTime={until}>{t('validUntil')} {date}</time>
              </span>
            </button>
            <a href={`/certificates/${file}.pdf`} target="_blank" rel="noopener noreferrer"
              type="application/pdf" aria-label={t('open', { skill })} aria-describedby={`skill-${file}-details`}>
              PDF <ArrowIcon direction="up-right" />
            </a>
          </li>
        ))}
      </ol>
      <p className={styles.issuer}><strong>{t('description')}</strong> {t('issuer')}</p>
    </section>
  );
}
