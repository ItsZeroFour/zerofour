'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cssMilliseconds } from '@/components/motion/css-time';
import styles from './FAQ.module.css';

export function QuestionMark({ label }: { label: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mark = button.current!;
    const section = mark.closest('section')!;
    const observer = new IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-visible', entry.isIntersecting);
    }, { rootMargin: '-65px 0px 0px' });
    observer.observe(section);

    function bounce(event: Event) {
      if (!(event.target instanceof HTMLDetailsElement) || !event.target.open) return;
      const css = getComputedStyle(mark);
      const duration = cssMilliseconds(css.getPropertyValue('--dur-base'));
      if (!duration) return;
      mark.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(-5%) rotate(-7deg)', offset: .36 },
        { transform: 'translateY(1%) rotate(2deg)', offset: .78 },
        { transform: 'translateY(0)' },
      ], { duration, easing: css.getPropertyValue('--ease-press') });
      mark.querySelector('ellipse:last-of-type')?.animate(
        [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }],
        { duration: duration * .65 }
      );
    }

    section.addEventListener('toggle', bounce, true);
    return () => {
      section.removeEventListener('toggle', bounce, true);
      observer.disconnect();
    };
  }, []);

  function next() {
    const list = Array.from(document.querySelectorAll<HTMLDetailsElement>('#faq-list details'));
    const current = list.findIndex(item => item.open);
    const item = list[(current + 1) % list.length];
    item.open = true;
    item.querySelector('summary')?.focus({ preventScroll: true });
    requestAnimationFrame(async () => {
      await Promise.allSettled(item.getAnimations({ subtree: true }).map(animation => animation.finished));
      if (item.open && item.contains(document.activeElement)) item.scrollIntoView({ block: 'nearest' });
    });
  }

  return (
    <button ref={button} className={styles.balloon} type="button" aria-controls="faq-list"
      aria-label={label} onClick={next}>
      <Image src="/images/faq-balloon.webp" width={800} height={1200} alt="" draggable={false}
        unoptimized onLoad={() => setReady(true)} />
      {ready && (
        <svg className={styles.face} viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
          <ellipse cx="34" cy="38" rx="5.6" ry="13" />
          <ellipse cx="66" cy="38" rx="5.6" ry="13" />
          <path d="M20 59C31 90 69 90 80 59M16 60l8-3m52 0 8 3" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}
