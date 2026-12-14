'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { paintPortrait } from './paint-portrait';
import styles from './Hero.module.css';

export function CodePortrait() {
  const t = useTranslations('portrait');
  const scene = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const portrait = useRef<ReturnType<typeof paintPortrait>>(undefined);
  const [code, setCode] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hero = scene.current?.closest('section');
    const image = photo.current;
    const canvas = screen.current;
    if (!hero || !image || !canvas) return;
    let live = true;
    const observer = new IntersectionObserver(([entry]) => {
      hero.toggleAttribute('data-past', !entry.isIntersecting);
      portrait.current?.setVisible(entry.isIntersecting);
    }, { rootMargin: '-65px 0px 0px' });
    observer.observe(hero);
    image.decode().then(() => {
      if (!live) return;
      portrait.current = paintPortrait(image, canvas);
      portrait.current?.setVisible(!hero.hasAttribute('data-past'));
      if (portrait.current) setReady(true);
    }).catch(() => { /* Keep the photograph if the canvas is unavailable. */ });
    return () => {
      live = false;
      portrait.current?.dispose();
      observer.disconnect();
    };
  }, []);

  function select(value: boolean) {
    if (!ready) return;
    setCode(value);
    portrait.current?.select(value);
  }

  return (
    <div className={styles.scene} ref={scene} data-code={code || undefined}>
      <div className={styles.cutout} onPointerMove={event => {
        if (event.pointerType !== 'mouse') return;
        const { offsetX, offsetY } = event.nativeEvent;
        const size = event.currentTarget.clientWidth;
        portrait.current?.track(offsetX / size, offsetY / size);
      }} onPointerLeave={() => portrait.current?.leave()} onClick={() => select(!code)}>
        <Image ref={photo} src="/images/andreev.webp" alt="" width={1254} height={1254} unoptimized preload draggable={false} />
        <canvas aria-hidden="true" ref={screen} />
      </div>
      <svg className={styles.ink} viewBox="0 0 640 274" fill="none" aria-hidden="true">
        <path pathLength="1" d="M37 181C-8 168 126 78 257 51C368 28 359 73 264 130C218 157 137 184 107 181C76 178 245 88 289 68C344 43 202 205 218 198C254 182 354 41 402 21C438 6 288 228 327 187C356 157 415 105 424 114C429 118 396 158 410 151C432 141 462 102 466 112C468 116 452 140 469 133L532 106M106 253Q379 160 604 133L558 149" />
      </svg>
      {ready && (
        <div className={styles.toggle} role="group" aria-label={t('codePortrait')}>
          <button type="button" aria-pressed={!code} onClick={() => select(false)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="M9 10V8m6 2V8M8 14q4 5 8 0" />
            </svg>
            {t('photo')}
          </button>
          <button type="button" aria-pressed={code} onClick={() => select(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18" aria-hidden="true">
              <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18" />
            </svg>
            {t('code')}
          </button>
        </div>
      )}
    </div>
  );
}
