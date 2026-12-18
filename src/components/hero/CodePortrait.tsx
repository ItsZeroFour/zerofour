'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { paintPortrait } from './paint-portrait';
import styles from './Hero.module.css';

export function CodePortrait({ children }: { children: ReactNode }) {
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
      <button type="button" disabled={!ready} aria-label={t('codePortrait')} aria-pressed={code} className={styles.cutout} onPointerMove={event => {
        if (event.pointerType !== 'mouse') return;
        const { offsetX, offsetY } = event.nativeEvent;
        const size = event.currentTarget.clientWidth;
        portrait.current?.track(offsetX / size, offsetY / size);
      }} onPointerLeave={() => portrait.current?.leave()} onClick={() => select(!code)}>
        <Image ref={photo} src="/images/andreev.webp" alt="" width={1254} height={1254} unoptimized preload draggable={false} />
        <canvas aria-hidden="true" ref={screen} />
      </button>
      {children}
    </div>
  );
}
