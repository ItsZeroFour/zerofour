import Image from 'next/image';
import styles from './Poster.module.css';

type Artwork = { slug: string; image?: string | null; poster: string };

export function Poster({ project, eager = false }: { project: Artwork; eager?: boolean }) {
  return (
    <div className={styles.art} data-slug={project.slug} aria-hidden="true">
      {project.image && <Image src={project.image} width={550} height={688}
        alt="" draggable={false} unoptimized loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'low'} />}
      <svg viewBox="0 0 300 60" fill="currentColor">
        <text x="150" y="52" textAnchor="middle" textLength="295" lengthAdjust="spacingAndGlyphs">{project.poster}</text>
      </svg>
    </div>
  );
}
