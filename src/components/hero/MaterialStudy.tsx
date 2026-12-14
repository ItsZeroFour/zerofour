'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Finish, mountCoil } from './coil';
import styles from './Hero.module.css';

export function MaterialStudy() {
  const t = useTranslations('portrait');
  const figure = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const coil = useRef<ReturnType<typeof mountCoil> | null>(null);
  const [material, setMaterial] = useState<Finish>('copper');
  const [ready, setReady] = useState(false);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const hero = figure.current?.closest('section');
    const element = canvas.current;
    const button = surface.current;
    if (!hero || !element || !button) return;
    let live = true;
    let started = false;
    let visible = false;

    function fallback() {
      if (!live) return;
      coil.current?.dispose();
      coil.current = null;
      setReady(false);
    }

    // At #work the hero still touches the bottom edge of the sticky header.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      hero.toggleAttribute('data-past', !visible);
      coil.current?.setVisible(visible);
      if (!visible || started) return;
      started = true;
      import('./coil').then(async ({ mountCoil }) => {
        await button.querySelector('img')?.decode().catch(() => {});
        if (!live) return;
        coil.current = mountCoil(element, button, () => setReady(true), setMoved, fallback);
        coil.current.setVisible(visible);
      }).catch(fallback);
    }, { rootMargin: '-65px 0px 0px' });
    observer.observe(hero);
    return () => {
      live = false;
      observer.disconnect();
      coil.current?.dispose();
      coil.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) coil.current?.setFinish(material);
  }, [material, ready]);

  return (
    <div className={styles.figure} ref={figure}>
      <svg width="0" height="0" aria-hidden="true">
        <filter id="coil-edges" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="1" bias="0.05" preserveAlpha="true" />
        </filter>
      </svg>
      <button type="button" ref={surface} className={styles.sculpture} disabled={!ready}
        aria-label={t('interact')} aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home">
        <Image className={styles.finish} data-finish={material} src="/images/coil.webp"
          width={1254} height={1254} unoptimized preload alt="" draggable={false} />
        <canvas ref={canvas} aria-hidden="true" />
        {ready && !moved && (
          <span className={styles.orbit} aria-hidden="true">
            <svg width="30" height="22" viewBox="0 0 30 22" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M11 16C-5 14 0 5 15 5s20 9 2 11m4-4-4 4 5 3" />
              <circle cx="15" cy="10" r="2" fill="currentColor" stroke="none" />
            </svg>
            360°
          </span>
        )}
      </button>
      {ready && moved && (
        <button type="button" className={styles.reset} aria-label={t('reset')} title={t('reset')}
          onClick={() => { coil.current?.reset(); surface.current?.focus({ preventScroll: true }); }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M4 4v6h6M4 10a8.3 8.3 0 1 1 1 7" />
          </svg>
        </button>
      )}
      <div className={styles.controls} role="group" aria-label={t('material')}>
        {(['copper', 'silver', 'wire'] as const).map(value => (
          <button type="button" key={value} aria-label={t(value)} title={t(value)}
            aria-pressed={material === value} onClick={() => setMaterial(value)}>
            <span data-swatch={value} />
          </button>
        ))}
      </div>
    </div>
  );
}
