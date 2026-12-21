'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import type { SiteContent } from '@/lib/content-types';
import { PixelScreen } from './PixelScreen';
import { BugRun } from './BugRun';
import styles from './Profile.module.css';

type Props = {
  roles: NonNullable<NonNullable<SiteContent['profile']>['experience']>;
  team: string;
  resume?: string;
  children: ReactNode;
};

const storySteps = ['team', 'code', 'release', 'growth'] as const;
const steps = [...storySteps, 'play'] as const;

export function Experience({ roles, team, resume, children }: Props) {
  const t = useTranslations('profile');
  const contact = useTranslations('portrait');
  const section = useRef<HTMLElement>(null);
  const computer = useRef<HTMLButtonElement>(null);
  const display = useRef<HTMLCanvasElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState(0);
  const [ready, setReady] = useState(false);
  const [job, ...otherJobs] = roles;
  const [role, company] = job?.title.split(' · ') ?? [];
  const [overview] = job?.text?.trim().split(/(?<=\.)\s+/) ?? [];
  const copy = {
    team: [overview, team].filter(Boolean).join(' '),
    code: t('process.codeText'),
    release: t('process.releaseText'),
    growth: t('process.growthText'),
  };
  const next = (selected + 1) % steps.length;
  const stage = steps[selected];
  const playing = stage === 'play';
  const nextStory = (selected + 1) % storySteps.length;

  useEffect(() => {
    const host = section.current!;
    const observer = new IntersectionObserver(([entry]) => {
      host.toggleAttribute('data-visible', entry.isIntersecting);
    }, { rootMargin: '-65px 0px 0px' });
    observer.observe(host);

    function activate(event: KeyboardEvent) {
      if ((event.key !== 'Enter' && !(playing && event.key === ' ')) || event.defaultPrevented ||
          event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
      const target = event.target;
      if (playing && target instanceof HTMLButtonElement && host.contains(target) &&
          target.getAttribute('aria-pressed') !== 'false') {
        event.preventDefault();
        if (!event.repeat) action.current?.click();
        return;
      }
      if (target !== document.body && target !== host) return;
      const bounds = host.getBoundingClientRect();
      if (bounds.top < innerHeight * .3 && bounds.bottom > innerHeight * .7) {
        event.preventDefault();
        if (!event.repeat) computer.current?.click();
      }
    }

    document.addEventListener('keydown', activate);
    return () => {
      observer.disconnect();
      document.removeEventListener('keydown', activate);
    };
  }, [playing]);

  return (
    <section id="experience" ref={section} className={styles.experience} aria-labelledby="experience-title">
      <h2 id="experience-title" className={styles.title}>
        <span className="visually-hidden">{t('experienceLabel')}</span>
        <span aria-hidden="true">{children}</span>
      </h2>
      <button type="button" ref={computer} className={styles.machine}
        data-ready={ready || undefined}
        aria-label={playing ? t('process.play') : t('process.next', { stage: t(`process.${steps[nextStory]}`) })}
        aria-labelledby={playing && ready ? 'game-action' : undefined}
        aria-controls="experience-story" onClick={() => playing ? action.current?.click() : setSelected(nextStory)}>
        <Image src="/images/experience-computer.webp" width={1254} height={1254}
          alt="" draggable={false} unoptimized onLoad={() => setReady(true)} />
        {ready && (stage === 'play' ? (
          <span className={styles.screen} aria-hidden="true">
            <canvas ref={display} width="120" height="96" />
          </span>
        ) : <PixelScreen stage={stage} />)}
      </button>
      {job && (
        <div className={styles.position}>
          <h3>{company || role}</h3>
          <p>
            {company && <span>{role}</span>}
            <span className={styles.period}>{job.period}
              <svg viewBox="0 0 220 20" fill="none" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength="1" d="M4 13Q85 0 207 5Q160 7 125 15Q165 10 216 12" />
              </svg>
            </span>
          </p>
        </div>
      )}
      <div className={styles.process} role="group" aria-label={t('process.group')}
        style={{ '--steps': steps.length } as React.CSSProperties}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          const index = event.key === 'ArrowRight' ? next : (selected + steps.length - 1) % steps.length;
          setSelected(index);
          event.currentTarget.querySelectorAll('button')[index].focus();
        }}>
        <span className={styles.slider} style={{ transform: `translateX(${selected * 100}%)` }} />
        {steps.map((step, index) => (
          <button type="button" key={step} aria-pressed={selected === index}
            aria-controls="experience-story"
            onClick={() => step === 'play' && playing ? action.current?.click() : setSelected(index)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              {step === 'team' && <><circle cx="9" cy="8" r="4" /><path d="M2 21v-2a7 6 0 0 1 14 0v2m0-17a4 4 0 0 1 0 8m2 2q4 1 4 6v1" /></>}
              {step === 'code' && <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18" />}
              {step === 'release' && <path d="M7 14Q9 5 21 3q-1 12-11 14Zm2-5H5l-3 5h5m8 1v4l-5 3v-5m-4 0-3 4m12-11 2-2" />}
              {step === 'growth' && <path d="M3 19h6v-5h6V9h6V4" />}
              {step === 'play' && <path strokeLinecap="round" strokeLinejoin="round" d="M8 5h8q4 0 5 5l1 7q0 5-6-1H8q-6 6-6 1l1-7q1-5 5-5ZM6 10.5h5M8.5 8v5m6.5-2h.1m2.5-2h.1" />}
            </svg>
            {t(`process.${step}`)}
          </button>
        ))}
      </div>
      <div id="experience-story" className={styles.story} aria-live="polite" aria-atomic={!playing}>
        {storySteps.map(step => <p key={step} aria-hidden={stage !== step}>{copy[step]}</p>)}
        {playing && !ready && <p aria-busy="true">{t('process.game.hint')}</p>}
        {playing && ready && <BugRun display={display} action={action} />}
      </div>
      <div className={styles.actions}>
        {resume ? (
          <a className={styles.resume} href={resume} download>{t('process.download')} <ArrowIcon direction="down" /></a>
        ) : (
          <a className={styles.resume} href="#contacts">{contact('contact')} <ArrowIcon direction="down-right" /></a>
        )}
        <a className={styles.skills} href="#skills">{t('process.skills')} <ArrowIcon direction="down" /></a>
      </div>
      {otherJobs.length > 0 && (
        <ol className={styles.otherJobs}>
          {otherJobs.map(row => (
            <li key={row.id ?? row.title}>
              <span>{row.period}</span>
              <h3>{row.title}</h3>
              <p>{row.text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
