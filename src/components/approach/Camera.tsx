'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import styles from './Method.module.css';

const steps = ['define', 'plan', 'check', 'release'] as const;

export function Camera() {
  const t = useTranslations('approach');
  const [active, setActive] = useState(0);
  const swipe = useRef({ x: 0, handled: false });
  const next = (active + 1) % steps.length;
  const action = active === 0 ? t('open') : next ? t('more') : t('close');

  return (
    <>
      <button type="button" className={styles.camera} data-step={active}
        aria-label={`${action}. ${t('next', { step: t(steps[next]) })}`} aria-controls="method-story"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          swipe.current = { x: event.clientX, handled: false };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const dx = event.clientX - swipe.current.x;
          // A tap immediately after a swipe can end without a synthetic click.
          if (Math.abs(dx) < 32 && event.pointerType !== 'touch') return;
          swipe.current.handled = true;
          setActive(dx >= 32 ? (active + steps.length - 1) % steps.length : next);
        }}
        onClick={event => {
          if (!event.detail || !swipe.current.handled) setActive(next);
        }}>
        <span className={styles.optics}>
          {[3, 2, 1, 0].map(layer => (
            <Image key={layer} className={styles.part} src={`/images/optic-${layer}.webp`}
              width={1080} height={1080} alt="" draggable={false} unoptimized />
          ))}
        </span>
        <span className={styles.trigger} aria-hidden="true">
          {action}
          <ArrowIcon direction="down-right" />
        </span>
      </button>
      <div className={styles.reader}>
        <div className={styles.rail} role="group" aria-label={t('title')}>
          {steps.map((key, index) => (
            <button type="button" key={key} aria-pressed={active === index}
              aria-label={`0${index + 1} · ${t(key)}`} aria-controls="method-story" onClick={() => setActive(index)}>
              0{index + 1}
            </button>
          ))}
        </div>
        <div id="method-story" className={styles.story} aria-live="polite" aria-atomic="true">
          {steps.map((key, index) => (
            <div key={key} aria-hidden={active !== index}>
              <h3>{t(key)}</h3>
              <p>{t(`${key}Text`)}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
