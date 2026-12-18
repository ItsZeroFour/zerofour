'use client';

import contacts from '@/lib/contacts.json';
import { Vinyl } from '@/components/brand/Vinyl';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import { Command, useCommandState } from 'cmdk';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import styles from './CommandPalette.module.css';

/**
 * Навигация через ⌘K / Ctrl+K. Кнопка «Меню» в шапке открывает её же —
 * на телефоне это обычное меню.
 */
type Props = { title: ReactNode; label: string; telegram?: string | null; email?: string | null; projectCount: number };

function focusCloseOnTouch(button: HTMLButtonElement | null) {
  if (button && window.matchMedia('(pointer: coarse)').matches) button.focus({ preventScroll: true });
}

function RecordCover({ title }: { title: ReactNode }) {
  const track = useCommandState(state => state.value?.match(/^\d{2}/)?.[0]);
  return (
    <div className={styles.cover} aria-hidden="true">
      <div className={styles.title}>{title}</div>
      <div className={styles.disc} style={{ '--spin': (Number(track ?? 0) * 24) + 'deg' } as CSSProperties}>
        <Vinyl track={track} />
      </div>
    </div>
  );
}

export function CommandPalette({ title, label, telegram, email, projectCount }: Props) {
  const t = useTranslations('palette');
  const copy = useTranslations();
  const sections = [
    ['work', t('work'), ['work', 'работы', 'проекты', 'portfolio', 'инженерные кейсы', 'engineering cases']],
    ['brands', t('brands'), ['brands', 'бренды', 'Яндекс', 'Т-Банк']],
    ['approach', t('approach'), ['approach', 'подход', 'how', 'Engineering First', 'Codex', 'Claude Code']],
    ['about', t('about'), ['about', 'обо мне']],
    ['stack', t('stack'), ['стек', 'stack', 'react', 'typescript', 'node']],
    ['experience', t('experience'), ['experience', 'опыт', 'команда']],
    ['skills', t('skills'), ['skills', 'certificates', 'навыки', 'сертификаты']],
    ['recommendations', copy('recommendations.title'), ['references', 'отзывы']],
    ['faq', copy('faq.title'), ['FAQ', 'вопросы', 'код', 'code', 'GitHub']],
    ['contacts', t('contacts'), ['contacts', 'контакты', 'hire', 'написать']],
  ] as const;
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (!open) returnFocus.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : trigger.current;
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open || !returnFocus.current) return;
    let disposed = false;
    let frame = 0;
    const animations = document.querySelector('[cmdk-dialog]')?.getAnimations() ?? [];
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (disposed) return;
      frame = requestAnimationFrame(() => {
        (returnFocus.current?.isConnected ? returnFocus.current : trigger.current)?.focus({ preventScroll: true });
      });
    });
    return () => { disposed = true; cancelAnimationFrame(frame); };
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  function run(fn: () => void) {
    setOpen(false);
    fn();
  }

  const goTo = (hash: string) => () => {
    const el = hash === '#top' ? document.body : document.querySelector<HTMLElement>(hash);
    if (!el || (pathname !== '/' && pathname !== '/recruiter')) {
      router.push(hash === '#top' ? '/' : `/${hash}`);
      return;
    }
    const target = hash === '#top' ? document.querySelector<HTMLElement>('#main') : el;
    if (target) {
      target.tabIndex = -1;
      returnFocus.current = target;
    }
    el.scrollIntoView({ block: 'start' });
  };

  const other = locale === 'ru' ? 'en' : 'ru';

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => { returnFocus.current = event.currentTarget; setOpen(true); }}
      >
        <span>{label}</span>
        <kbd className={styles.kbd}>⌘K</kbd>
      </button>

      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label={t('title')}
        loop
        filter={(value, search, keywords) =>
          [value, ...(keywords ?? [])].join(' ').toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0
        }
        overlayClassName={styles.overlay}
        contentClassName={styles.content}
        className={styles.cmd}
      >
        <RecordCover title={title} />
        <div className={styles.search}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
          </svg>
          <Command.Input className={styles.input} placeholder={t('placeholder')} />
          <button ref={focusCloseOnTouch} type="button" className={styles.close} aria-label={t('close')}
            onKeyDown={e => { if (e.key === 'Enter') e.stopPropagation(); }}
            onClick={() => setOpen(false)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
        </div>
        <Command.List className={styles.list}>
          <Command.Empty className={styles.empty}>{t('empty')}</Command.Empty>

          <Command.Group heading={t('groupNav')} className={styles.group}>
            {sections.map(([id, name, keywords], i) => {
              const number = String(i + 1).padStart(2, '0');
              return (
                <Command.Item key={id} className={styles.item} value={`${number} ${name}`}
                  keywords={[...keywords]} onSelect={() => run(goTo(`#${id}`))}>
                  <span className={styles.index}>{number}</span>
                  {name}
                  {id === 'work' && <span className={styles.count}>({projectCount})</span>}
                  <ArrowIcon direction="up-right" />
                </Command.Item>
              );
            })}
          </Command.Group>

          <Command.Group heading={t('groupContact')} className={styles.group}>
            {telegram ? (
              <Command.Item
                className={styles.item}
                keywords={['telegram', 'tg', 'телеграм']}
                onSelect={() => run(() => window.open(`https://t.me/${telegram}`, '_blank', 'noopener'))}
              >
                <span className={styles.index}>TG</span>
                {t('telegram')}
                <span className={styles.meta}>@{telegram}</span>
              </Command.Item>
            ) : null}
            <Command.Item
              className={styles.item}
              keywords={['habr', 'хабр', 'статьи', 'articles']}
              onSelect={() => run(() => window.open(contacts.habr, '_blank', 'noopener,noreferrer'))}
            >
              <span className={styles.index}>H</span>
              {t('habr')}
            </Command.Item>
            {email ? (
            <>
            <Command.Item
              className={styles.item}
              keywords={['email', 'mail', 'почта']}
              onSelect={() => run(() => (window.location.href = `mailto:${email}`))}
            >
              <span className={styles.index}>@</span>
              {t('email')}
              <span className={styles.meta}>{email}</span>
            </Command.Item>
            <Command.Item
              className={styles.item}
              keywords={['copy', 'копировать', 'email']}
              onSelect={() =>
                run(() => {
                  navigator.clipboard?.writeText(email).then(() => setToast(t('copied')));
                })
              }
            >
              <span className={styles.index}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M8 8h13v13H8zM15 5V2H2v13h3" />
                </svg>
              </span>
              {t('copyEmail')}
            </Command.Item>
            </>
            ) : null}
          </Command.Group>

          <Command.Group heading={t('groupSite')} className={styles.group}>
            <Command.Item className={styles.item} keywords={['top', 'наверх', 'cover', 'обложка']} onSelect={() => run(goTo('#top'))}>
              <span className={styles.index}>00</span>
              {t('top')}
            </Command.Item>
            <Command.Item className={styles.item} keywords={['recruiter', 'рекрутер', 'CV']}
              onSelect={() => run(() => router.push(pathname === '/recruiter' ? '/' : '/recruiter'))}>
              <span className={styles.index}><ArrowIcon direction="swap" /></span>
              {copy(pathname === '/recruiter' ? 'recruiter.regular' : 'recruiter.compact')}
            </Command.Item>
            <Command.Item
              className={styles.item}
              keywords={['language', 'язык', 'english', 'русский', other]}
              onSelect={() => run(() => router.replace(pathname, { locale: other }))}
            >
              <span className={styles.index}>{other.toUpperCase()}</span>
              {t('lang')}
            </Command.Item>
          </Command.Group>
        </Command.List>
        <p className={styles.hint} aria-hidden="true">
          {t('hint')}
        </p>
      </Command.Dialog>

      <p className={styles.toast} role="status" aria-live="polite" data-show={toast ? 'true' : undefined}>
        {toast}
      </p>
    </>
  );
}
