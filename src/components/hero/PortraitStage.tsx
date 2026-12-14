'use client';

import Image from 'next/image';
import { useId, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import styles from './PortraitStage.module.css';

type Demo = { title: string; href: string; audience?: string };

export function PortraitStage({ demo, children }: { demo?: Demo; children: ReactNode }) {
  const t = useTranslations('replay');
  const id = useId();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'first' | 'retry' | 'saved' | 'return'>('first');
  const [member, setMember] = useState(true);
  const verified = step === 'saved' || step === 'return';
  const stage = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; x: number; travel: number } | null>(null);
  const dragged = useRef(false);
  if (!demo) return children;

  function advance() {
    if (step === 'return') {
      setMember(true);
      setStep('first');
    } else if (step === 'saved') {
      setStep('return');
    } else {
      setStep(member ? 'saved' : 'retry');
    }
  }

  function finishDrag() {
    drag.current = null;
    stage.current?.style.removeProperty('--reveal');
    stage.current?.removeAttribute('data-dragging');
  }

  return (
    <div ref={stage} className={styles.stage} data-open={open || undefined}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          handle.current?.focus({ preventScroll: true });
        }
      }}>
      <div className={styles.front} inert={open}>{children}</div>
      <div className={styles.track}>
        <button type="button" className={styles.handle} ref={handle} aria-controls={id} aria-expanded={open}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            dragged.current = false;
            drag.current = { id: event.pointerId, x: event.clientX, travel: Math.max(1, event.currentTarget.parentElement!.clientWidth) };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            const root = stage.current;
            const start = drag.current;
            if (start?.id !== event.pointerId || !root) return;
            const distance = start.x - event.clientX;
            if (Math.abs(distance) < 8 && !dragged.current) return;
            dragged.current = true;
            const fraction = Math.min(1, Math.max(0, (open ? 1 : 0) + distance / start.travel));
            root.dataset.dragging = '';
            root.style.setProperty('--reveal', `${fraction * 100}%`);
          }}
          onLostPointerCapture={event => { if (drag.current?.id === event.pointerId) finishDrag(); }}
          onPointerUp={event => {
            const start = drag.current;
            if (start?.id !== event.pointerId) return;
            const distance = start.x - event.clientX;
            if (dragged.current && Math.abs(distance) > start.travel * .15) setOpen(distance > 0);
            finishDrag();
          }}
          onClick={event => { if (!dragged.current || event.detail === 0) setOpen(!open); }}>
          <span className={styles.grip}><svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m12 3-8 8 8 8m10-16-8 8 8 8" /></svg></span>
          {t(open ? 'close' : 'open')}
        </button>
      </div>
      <div className={styles.back} id={id} inert={!open}>
        <div className={styles.scene}>
          <div className={styles.screen} aria-hidden="true">
            <div className={styles.shot} data-verified={verified || undefined}>
              <Image src="/images/august.webp" alt="" width={1400} height={662} unoptimized fetchPriority="low" />
              <div className={styles.tile}>
                {verified && <svg viewBox="0 0 32 32" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 17 7 7L27 8" /></svg>}
              </div>
            </div>
          </div>
          <div className={styles.story}>
            <h2>{demo.title}</h2>
            <p>{t('intro')}{demo.audience && <> {t('audience', { count: demo.audience })}</>}</p>
            <div className={styles.trace} data-step={step} aria-hidden="true">
              <span>VK API</span><span>{t('profile')}</span><span>{t('task')}</span>
            </div>
            <div aria-live="polite" aria-atomic="true" className={styles.result}>
              <h3>{t(`${step}Title`)}</h3>
              <p>{t(step)}</p>
            </div>
            <div>
              {!verified && <label className={styles.member}>
                <input type="checkbox" checked={member} onChange={event => setMember(event.target.checked)} />
                {t('member')}
              </label>}
              <button type="button" className={styles.next} onClick={advance}>
                {t(verified ? `${step}Action` : 'firstAction')}<ArrowIcon direction="swap" />
              </button>
            </div>
          </div>
        </div>
        <Link href={demo.href} className={styles.case}>{t('case')}<ArrowIcon direction="up-right" /></Link>
      </div>
    </div>
  );
}
