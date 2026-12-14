'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import type { MediaDoc } from '@/lib/content-types';
import styles from './ProjectLens.module.css';

export function ProjectLens({ image, title }: { image: MediaDoc; title: string }) {
  const t = useTranslations('project');
  const dialog = useRef<HTMLDialogElement>(null);
  const local = image.url!.startsWith('/images/screens/');
  const alt = image.alt || title;
  const wide = image.sizes?.wide;

  return (
    <div className={styles.lens}>
      <button type="button" className={styles.open} aria-haspopup="dialog"
        aria-label={`${t('zoom')} · ${alt}`} onClick={() => dialog.current?.showModal()}>
        <Image src={wide?.url || image.url!} alt={alt} unoptimized={local}
          width={wide?.width ?? image.width ?? 1600} height={wide?.height ?? image.height ?? 900} sizes="94vw" />
        <span aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" />
          </svg>
        </span>
      </button>
      <dialog ref={dialog} className={styles.zoom} aria-label={alt} onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <button type="button" aria-label={t('close')} onClick={() => dialog.current?.close()}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 4l16 16M20 4 4 20" />
          </svg>
        </button>
        <div tabIndex={0} role="region" aria-label={alt}>
          <Image src={image.url!} width={image.width ?? 1600} height={image.height ?? 900} unoptimized alt={alt} />
        </div>
        <span>{t('pan')}</span>
      </dialog>
    </div>
  );
}
