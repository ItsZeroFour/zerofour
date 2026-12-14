'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import styles from './Contacts.module.css';

export function ContactPlane() {
  const plane = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const figure = plane.current!;
    const footer = figure.closest('footer')!;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === footer) footer.toggleAttribute('data-visible', entry.isIntersecting);
        else if (entry.isIntersecting) {
          figure.setAttribute('data-flown', '');
          observer.unobserve(figure);
        }
      }
    }, { rootMargin: '-65px 0px 0px' });
    observer.observe(footer);
    observer.observe(figure);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={plane} className={styles.flight} aria-hidden="true">
      <svg className={styles.trail} viewBox="0 0 360 160" fill="none">
        <path d="M2 142C62 156 153 126 145 79C137 29 62 68 103 104C143 140 244 112 358 2"
          stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="9 10" />
      </svg>
      <Image src="/images/contact-plane.webp" width={1302} height={868} alt="" draggable={false}
        unoptimized onLoad={() => plane.current?.setAttribute('data-ready', '')} />
    </span>
  );
}

export function Email({ address }: { address: string }) {
  const t = useTranslations();
  const email = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setStatus(t('palette.copied'));
    } catch {
      if (!email.current) return;
      const range = document.createRange();
      range.selectNodeContents(email.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setStatus(t('contacts.manualCopy'));
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 2600);
  }

  return (
    <div className={styles.email}>
      <a ref={email} href={`mailto:${address}`}>{address}</a>
      <button type="button" onClick={copy} aria-label={t('palette.copyEmail')} title={t('palette.copyEmail')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          {status === t('palette.copied') ? <path d="m3 12 6 6L21 6" /> : (
            <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M15 5V3H4v13h1" /></>
          )}
        </svg>
      </button>
      <span role="status">{status}</span>
    </div>
  );
}
