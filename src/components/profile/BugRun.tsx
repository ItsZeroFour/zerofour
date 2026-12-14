import { useEffect, useState, type RefObject } from 'react';
import { useTranslations } from 'next-intl';
import styles from './Profile.module.css';

type Status = { phase: 'ready' | 'running' | 'paused' | 'over'; score: number; best: number };
const recordKey = 'zerofour.bug-run.best';

function readBest() {
  try {
    const value = Number(localStorage.getItem(recordKey));
    if (Number.isSafeInteger(value) && value > 0) return value;
  } catch { /* Storage can be blocked in a private window. */ }
  return 0;
}

function runGame(canvas: HTMLCanvasElement, button: HTMLButtonElement, update: (state: Status) => void) {
  const ctx = canvas.getContext('2d')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let phase: Status['phase'] = 'ready';
  let best = readBest();
  let frame = 0;
  let last = 0;
  let score = 0;
  let bug = 82;
  let distance = 0;
  let jump = 0;
  const style = getComputedStyle(canvas);
  const yellow = style.color;
  const font = 'bold 15px ' + style.getPropertyValue('--font-mono');
  const pink = '#ff6988';
  const sky = '#95adff';
  const dark = '#09091a';

  function rect(color: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function height() {
    return 132 * jump * (1 - jump);
  }

  function paint() {
    ctx.clearRect(0, 0, 120, 96);
    const scroll = reduced.matches ? 0 : Math.floor(distance);
    for (let i = 0; i < 21; i++) {
      const x = (i * i * 31 + i * 7 + 120 - Math.floor(scroll / 8) % 120) % 120;
      rect(sky, x, i * 19 % 54 + 4, 2, 2);
    }
    // Two depths of skyline behind the track.
    for (let i = 0; i < 12; i++) {
      const x = i * 12 - Math.floor(scroll / 4) % 12;
      const h = 9 + ((i + Math.floor(scroll / 48)) * 17 % 23);
      rect('#283386', x, 78 - h, 10, h);
      rect('#596ef9', x + 2, 80 - h, 2, 4);
      rect('#161e53', x + 4, 68 - h % 11, 11, 21);
    }
    rect(sky, 0, 78, 120, 2);
    rect('#4e5be0', 0, 80, 120, 3);
    for (let i = 0; i < 7; i++) rect(sky, i * 20 - scroll % 20, 86, 10, 2);

    // Robot and bug share the same two-pixel grid.
    const y = 78 - Math.round(height());
    const stride = !jump && Math.floor(scroll / 8) % 2 ? 2 : 0;
    rect(yellow, 28, y - 22, 4, 6);
    rect(yellow, 22, y - 16, 16, 12);
    rect(yellow, 20, y - 14, 20, 8);
    rect(dark, 26, y - 14, 12, 6);
    rect('#fff', 30, y - 12, 2, 2);
    rect('#fff', 34, y - 12, 2, 2);
    rect(yellow, 22 - stride, y - 4, 6, 4 - stride);
    rect(yellow, 32 + stride, y - 4, 6, 2 + stride);
    const x = Math.round(bug);
    rect(pink, x, 68, 16, 8);
    rect(pink, x + 2, 66, 12, 4);
    for (const side of [0, 1]) {
      rect(pink, x + 2 + side * 10, 64, 2, 2);
      rect(pink, x + side * 14, 62, 2, 2);
      rect(dark, x + 2 + side * 8, 70, 4, 2);
      rect(pink, x + 2 + side * 10, 76, 2, 2);
    }

    ctx.textAlign = 'center';
    ctx.font = font;
    if (phase === 'ready') {
      // Hand-lettered BUG RUN title with a two-pixel extrusion.
      for (const dy of [2, 0]) {
        ctx.fillStyle = dy ? '#5366fa' : yellow;
        const letters = [
          [30, 17, 30, 17, 30], [17, 17, 17, 17, 14], [15, 16, 23, 17, 15],
          [30, 17, 30, 20, 18], [17, 17, 17, 17, 14], [17, 25, 21, 19, 17],
        ];
        letters.forEach((rows, i) => rows.forEach((row, j) => {
          for (let k = 0; k < 5; k++) {
            if (row & (16 >> k)) ctx.fillRect(4 + i * 18 + (i >= 3 ? 6 : 0) + k * 3, 11 + j * 4 + dy, 3, 4);
          }
        }));
      }
      for (let i = 0; i < 5; i++) rect(yellow, 56, 38 + i * 2, 10 - Math.abs(i - 2) * 4, 2);
    } else {
      ctx.fillStyle = yellow;
      ctx.fillText(String(score).padStart(3, '0'), 60, 17);
      if (phase !== 'running') {
        rect(dark, 8, 23, 104, 22);
        ctx.fillStyle = phase === 'over' ? pink : sky;
        ctx.fillText(phase === 'over' ? 'GAME OVER' : 'II', 60, 39, 100);
      }
    }
  }

  function publish() {
    if (score > best) {
      best = score;
      try { localStorage.setItem(recordKey, String(score)); } catch { /* Keep the session score. */ }
    }
    update({ phase, score, best });
  }

  function tick(now: number) {
    const dt = Math.max(0, Math.min((now - last) / 1000, .04));
    last = now;
    const travel = dt * Math.min(68 + score * 3, 112);
    distance += travel;
    const previous = bug;
    bug -= travel;
    jump = Math.max(0, jump - dt / .9);
    // Forgive contact at the sprite edges and ignore the antennae.
    if (bug < 36 && bug > 8 && height() < 11) {
      phase = 'over';
      publish();
    } else if (previous > 8 && bug <= 8) {
      score++;
      publish();
    }
    if (bug < -16) bug = 120 + Math.random() * 30;
    paint();
    if (phase === 'running') frame = requestAnimationFrame(tick);
  }

  function act() {
    if (phase === 'running') {
      if (!jump) jump = 1;
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    if (bounds.top < 64 || bounds.bottom > innerHeight) {
      canvas.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    if (phase !== 'paused') {
      score = distance = jump = 0;
      bug = 120;
    } else if (!jump && bug < 60 && bug > 8) {
      jump = 1;
    }
    phase = 'running';
    last = performance.now();
    publish();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (phase !== 'running') return;
    cancelAnimationFrame(frame);
    phase = 'paused';
    paint();
    publish();
  }

  function onFocus(event: FocusEvent) {
    if (event.target instanceof Element && event.target.closest('[role="dialog"]')) pause();
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .75) pause();
  }, { threshold: .75, rootMargin: '-64px 0px 0px' });
  observer.observe(canvas);
  paint();
  button.addEventListener('click', act);
  window.addEventListener('blur', pause);
  document.addEventListener('focusin', onFocus);
  document.addEventListener('visibilitychange', pause);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    button.removeEventListener('click', act);
    window.removeEventListener('blur', pause);
    document.removeEventListener('focusin', onFocus);
    document.removeEventListener('visibilitychange', pause);
  };
}

export function BugRun({ display, action }: {
  display: RefObject<HTMLCanvasElement | null>;
  action: RefObject<HTMLButtonElement | null>;
}) {
  const t = useTranslations('profile.process.game');
  const [{ phase, score, best }, setStatus] = useState<Status>(() => ({
    phase: 'ready', score: 0, best: readBest(),
  }));
  useEffect(() => runGame(display.current!, action.current!, setStatus), [display, action]);

  return (
    <div className={styles.game}>
      <p>{t('hint')}</p>
      <div className={styles.controls}>
        <button id="game-action" type="button" ref={action}>
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {phase === 'running' ? <path d="M7 1h2v2h2v2h2v2h2v2h-4V7H9v8H7V7H5v2H1V7h2V5h2V3h2z" /> : <path d="M3 1v14l12-7z" />}
          </svg>
          {t(phase)}
        </button>
        <span>{t('score')} <strong>{score}</strong></span>
        <span>{t('best')} <strong>{best}</strong></span>
      </div>
    </div>
  );
}
