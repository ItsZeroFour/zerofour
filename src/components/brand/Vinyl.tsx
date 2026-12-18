import Image from 'next/image';
import { Mark } from './Mark';
import styles from './Vinyl.module.css';

export function Vinyl({ track }: { track?: string }) {
  return (
    <span className={styles.record} aria-hidden="true">
      <Image src="/images/record.webp" alt="" width={1000} height={1000}
        unoptimized draggable={false} loading="eager" />
      <span className={styles.label}>{track || <Mark />}</span>
    </span>
  );
}

