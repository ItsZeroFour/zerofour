'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Signal } from './Signal';
import styles from './Method.module.css';

const digits = [
  'M0 50Q0 0 56 0T112 50V150Q112 200 56 200T0 150ZM45 43V157Q45 168 56 168T67 157V43Q67 32 56 32T45 43Z',
  'M14 24Q49 22 59 2H93V198H46V54H14Z',
  'M0 49Q0 0 56 0T112 49C112 95 92 101 57 143L44 160H111V198H0V166C0 128 67 85 67 55V44Q67 32 56 32T45 44V70H0Z',
  'M0 50Q0 0 56 0T112 50V67Q112 89 89 97Q112 104 112 129V150Q112 200 56 200T0 150V125H45V156Q45 168 56 168T67 156V127Q67 114 50 114H35V81H50Q67 81 67 68V44Q67 32 56 32T45 44V67H0Z',
];

function Pair({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 232 200" preserveAspectRatio="none" fill="currentColor" fillRule="evenodd">
      <path d={digits[0]} />
      <g transform="translate(120)"><path key={value} d={digits[value]} /></g>
    </svg>
  );
}

export function Generation() {
  const t = useTranslations('approach');
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<'idle' | 'ready' | 'fast' | 'early' | number>('idle');
  const state = typeof phase === 'number' ? (phase ? 'running' : 'waiting') : phase;
  const busy = state === 'running' || state === 'fast';
  const seconds = typeof phase === 'number' ? phase : phase === 'ready' ? 0 : phase === 'early' ? 2 : 3;
  const action = { idle: 'start', running: 'hold', waiting: 'release', ready: 'compare', fast: 'hold', early: 'reset' }[state];

  useEffect(() => {
    if (!busy) return;
    // Both scenarios start at three seconds. Only an early reply can skip the queue.
    const ticks = state === 'fast' ? ['early'] as const : [2, 1, 0];
    const timers = ticks.map((next, i) => window.setTimeout(() => setPhase(next), (i + 1) * 1000));
    return () => timers.forEach(id => clearTimeout(id));
  }, [busy, state]);

  function advance() {
    if (busy) return;
    if (state === 'waiting') setPhase('ready');
    else setPhase(state === 'ready' ? 'fast' : 3);
  }

  return (
    <>
      <div className={styles.stage} data-phase={state}>
        <div className={styles.clock} aria-hidden="true">
          <div><Pair value={0} /><span>{t('minutes')}</span></div>
          <div><Pair value={seconds} /><span>{t('seconds')}</span></div>
        </div>
        <span className="visually-hidden" role="timer">{t('count', { seconds })}</span>
        <Signal mode={state === 'fast' ? 'fast' : typeof phase === 'number' ? 'delayed' : 'rest'} />
      </div>
      <div className={styles.story} aria-live="polite" aria-atomic="true">
        {(['idle', 'running', 'waiting', 'ready', 'early'] as const).map(key => (
          <div key={key} aria-hidden={(state === 'fast' ? 'running' : state) !== key}>
            <h3>{t(key)}</h3>
            <p>{t(`${key}Text`)}</p>
          </div>
        ))}
      </div>
      <div className={styles.controls}>
        <button className={styles.trigger} type="button" onClick={advance} data-action={action}
          aria-disabled={busy}>
          {t(action)}
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {action === 'hold' ? <circle cx="12" cy="12" r="9" stroke="currentColor" fill="none" strokeWidth="2" strokeDasharray="36 21" /> :
              action === 'compare' ? <path d="M2 4l10 8L2 20zm10 0 10 8-10 8z" /> :
              action === 'start' ? <path d="M5 3h5v18H5zm9 0h5v18h-5z" /> : action === 'release'
              ? <path d="M5 2l16 10L5 22z" />
              : <path d="M3 4v7h7M3.3 10a9 9 0 1 1 1 7" fill="none" stroke="currentColor" strokeWidth="2" />}
          </svg>
        </button>
        <button className={styles.review} type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
          {t('review')}
        </button>
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="review-title">
        <h3 id="review-title">{t('review')}</h3>
        {t.raw('reviewText').map((paragraph: string) => <p key={paragraph}>{paragraph}</p>)}
        <dl>
          <div><dt>{t('noFile')}</dt><dd>{t('queue')}</dd></div>
          <div><dt>{t('hasFile')}</dt><dd>{t('show')}</dd></div>
        </dl>
        <button type="button" onClick={() => dialog.current?.close()}>{t('close')}</button>
      </dialog>
    </>
  );
}
