'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { Mark } from '@/components/brand/Mark';
import { Nameplate } from '@/components/hero/Nameplate';
import { cssMilliseconds } from '@/components/motion/css-time';
import styles from './Brands.module.css';

const keys = [
  { id: 'yandex', ru: 'Яндекс', en: 'Yandex', note: 'C', hz: 261.63 },
  { id: 'kino', ru: 'Кинопоиск', en: 'Kinopoisk', note: 'E', hz: 329.63 },
  { id: 'fund', ru: 'Фонд кино', en: 'Cinema Fund', note: 'G', hz: 392 },
  { id: 'tbank', ru: 'Т-Банк', en: 'T-Bank', note: 'A', hz: 440 },
];

function strike(audio: AudioContext, hz: number) {
  const now = audio.currentTime;
  // A short, brighter overtone gives each note a percussive attack.
  for (const harmonic of [1, 3]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const end = now + (harmonic === 1 ? 1.2 : .22);
    tone.frequency.value = hz * harmonic;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(.14 / harmonic, now + .008);
    volume.gain.exponentialRampToValueAtTime(.0001, end);
    tone.connect(volume).connect(audio.destination);
    tone.start(now);
    tone.stop(end);
  }
}

export function Brands() {
  const t = useTranslations('work');
  const locale = useLocale();
  const audio = useRef<AudioContext | null>(null);
  const lettering = useRef<HTMLSpanElement>(null);

  useEffect(() => () => { void audio.current?.close(); }, []);

  function play(index: number, button: HTMLButtonElement) {
    const { hz } = keys[index];
    if (window.AudioContext) {
      const context = audio.current ??= new AudioContext();
      if (context.state === 'suspended') void context.resume();
      strike(context, hz);
    }

    const css = getComputedStyle(document.documentElement);
    const duration = cssMilliseconds(css.getPropertyValue('--dur-base'));
    const led = button.querySelector('i');
    led?.getAnimations().forEach(animation => animation.cancel());
    led?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: cssMilliseconds(css.getPropertyValue('--dur-fade')) * 2 });
    if (duration) {
      const start = index / (keys.length - 1);
      const easing = css.getPropertyValue('--ease-press').trim();
      lettering.current?.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      lettering.current?.querySelectorAll('path').forEach((letter, i, letters) => {
        const distance = Math.abs(i / (letters.length - 1) - start);
        letter.animate([
          { scale: '1 1' },
          { scale: `1 ${.77 + distance * .19}`, offset: .18 },
          { scale: '1 1.03', offset: .54 },
          { scale: '1 1' },
        ], { duration, delay: distance * duration * .36, easing });
      });
    }
  }

  return (
    <section className={styles.brands} id="brands" aria-labelledby="brands-title">
      <div className={styles.scene}>
        <h2 id="brands-title">
          <span className="visually-hidden">{t('brands')} </span>
          <span ref={lettering} aria-hidden="true"><Nameplate word={t('brands')} /></span>
          <span className={styles.caption}>{t('credits')}</span>
        </h2>
        <div className={styles.stage}>
          <div className={styles.instrument}>
            <div className={styles.deck}>
              <div className={styles.panel} aria-hidden="true">
                <Mark />
                <span className={styles.grille} />
              </div>
              <ul className={styles.keys}>
                {keys.map(({ id, ru, en, note }, index) => {
                  const brand = locale === 'ru' ? ru : en;
                  return (
                    <li key={id} className={styles[id]}>
                      <button type="button" onClick={event => play(index, event.currentTarget)}
                        aria-label={t('playNote', { brand, note })}>
                        <span className={styles.cap}>
                          <span aria-hidden="true">{note}</span>
                          <i aria-hidden="true" />
                          <Image src={`/brand/${id}.svg`} alt={brand} width={300} height={100}
                            draggable={false} unoptimized />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
        <p className={styles.hint}>{t('playKeys')}</p>
      </div>
    </section>
  );
}
