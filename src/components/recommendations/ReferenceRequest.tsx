'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import styles from './Recommendations.module.css';

function Display({ open }: { open: boolean }) {
  return (
    <svg className={styles.lcd} viewBox="0 0 100 52" fill="currentColor" aria-hidden="true">
      <path d="M4 8h2v2H4zm4-2h2v4H8zm4-2h2v6h-2zm4-2h2v8h-2zM81 3h13v2h2v3h-2v2H81zM83 5v3h9V5z" fillRule="evenodd" />
      <text x="50" y="10" textAnchor="middle">04:04</text>
      {open ? (
        <g className={styles.message}>
          <path fillRule="evenodd" d="M29 15h42v24H51v3h-4v3h-4v3h-4v-9H29zm3 3v18h10v6h1v-3h4v-3h21V18z" />
          <path d="M37 24h6v6h-6zm10 0h6v6h-6zm10 0h6v6h-6z" />
        </g>
      ) : (
        <g className={styles.message}>
          <path fillRule="evenodd" d="M29 17h42v27H29zm3 3v21h36V20z" />
          <path d="M32 20h4v3h4v3h4v3h4v3h4v-3h4v-3h4v-3h4v-3h4v4h-4v3h-4v3h-4v3h-4v3h-4v-3h-4v-3h-4v-3h-4v-3h-4zM32 38h4v-3h4v-3h4v3h-4v3h-4v3h-4zm36 0h-4v-3h-4v-3h-4v3h4v3h4v3h4z" />
          <path d="M17 29h3v-4h2v4h3v2h-3v4h-2v-4h-3zm58-7h3v-4h2v4h3v2h-3v4h-2v-4h-3z" />
        </g>
      )}
    </svg>
  );
}

type Props = { telegram?: string | null; email?: string | null; children: ReactNode };

export function ReferenceRequest({ telegram, email, children }: Props) {
  const t = useTranslations('recommendations');
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState(t('message'));
  const phone = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const draft = useRef<HTMLDivElement>(null);
  const body = encodeURIComponent(message.trim());

  useEffect(() => {
    const section = phone.current!.closest('section')!;
    const observer = new IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-visible', entry.isIntersecting);
      if (entry.intersectionRatio >= .25) section.setAttribute('data-seen', '');
    }, { rootMargin: '-65px 0px 0px', threshold: [0, .25] });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function toggle(button: HTMLButtonElement) {
    if (!open) trigger.current = button;
    setOpen(!open);
  }

  useEffect(() => {
    if (!trigger.current) return;
    if (open) draft.current?.scrollIntoView({ block: 'nearest' });
    (open ? close.current : trigger.current)?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className={styles.scene} data-open={open || undefined}
      onKeyDown={event => {
        if (open && event.key === 'Escape') setOpen(false);
      }}>
      <button className={styles.phone} ref={phone} type="button" aria-expanded={open}
        aria-controls="reference-draft" aria-label={t(open ? 'close' : 'request')}
        onClick={event => toggle(event.currentTarget)}>
        <Image src="/images/reference-phone.webp" width={880} height={1320} unoptimized alt=""
          draggable={false} onLoad={() => setReady(true)} />
        {ready && <>
          <Display open={open} />
          <svg className={styles.ring} viewBox="0 0 110 112" fill="none" aria-hidden="true">
            <path d="M10 51 24 6M36 67 85 22M50 95 104 85" />
          </svg>
        </>}
      </button>
      <div className={styles.panel}>
        <div className={styles.info} aria-hidden={open} inert={open}>
          {children}
          <button type="button" className={styles.action} aria-controls="reference-draft" aria-expanded={open}
            onClick={event => toggle(event.currentTarget)}>
            {t('request')} <ArrowIcon direction="up-right" />
          </button>
        </div>
        <div id="reference-draft" ref={draft} className={styles.draft} inert={!open} aria-hidden={!open}>
          <div className={styles.draftHead}>
            <label htmlFor="reference-message">{t('draft')}</label>
            <button type="button" ref={close} className={styles.close} aria-label={t('close')} onClick={() => setOpen(false)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
            </button>
          </div>
          <textarea id="reference-message" rows={5} maxLength={500} value={message} onChange={event => setMessage(event.target.value)} />
          <div className={styles.channels}>
            {telegram && <a className={styles.action} href={`https://t.me/${telegram}?text=${body}`} target="_blank" rel="noopener noreferrer">
              Telegram <ArrowIcon direction="up-right" />
            </a>}
            {email && <a className={styles.email} href={`mailto:${email}?subject=${encodeURIComponent(t('subject'))}&body=${body}`}>
              {t('email')} <ArrowIcon direction="up-right" />
            </a>}
            {!telegram && !email && <a className={styles.action} href="#contacts">{t('contacts')} <ArrowIcon direction="down" /></a>}
          </div>
        </div>
      </div>
    </div>
  );
}
