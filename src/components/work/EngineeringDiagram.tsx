'use client';

import { useId, useState, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import type { ProjectEngineering } from '@/lib/project-engineering';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import styles from './EngineeringDiagram.module.css';

export function EngineeringDiagram({ diagram, nda }: { diagram: ProjectEngineering; nda?: boolean | null }) {
  const t = useTranslations('engineering');
  const [selected, setSelected] = useState(0);
  const id = useId();
  const node = diagram.nodes[selected];
  const count = diagram.nodes.length;
  const points = diagram.nodes.map((_, i) => ({ x: (i + .5) * 100 / count, y: i % 2 ? 68 : 32 }));
  const route = points.map((p, i) => i === 0 ? `M${p.x} ${p.y}` : `H${(p.x + points[i - 1].x) / 2}V${p.y}H${p.x}`).join(' ');

  return (
    <section id="implementation" className={styles.engineering}>
      <header className={styles.head}>
        <p>{t('kicker')}</p>
        <h2>{diagram.title}</h2>
        <span>{t('hint')}</span>
      </header>
      <div className={styles.circuit} role="group" aria-label={t('select')} style={{ '--node-count': count } as CSSProperties}>
        <svg className={styles.wires} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={route} />
          <path key={selected} d={route} className={styles.signal} pathLength="1" />
        </svg>
        {diagram.nodes.map((item, i) => (
          <button key={item.id} type="button" className={styles.node} aria-pressed={selected === i}
            aria-controls={id} onClick={() => setSelected(i)}>
            <span>{String(i + 1).padStart(2, '0')}<ArrowIcon direction="down-right" /></span>
            {item.label}
          </button>
        ))}
      </div>
      <div id={id} className={styles.detail} aria-live="polite" aria-atomic="true">
        <h3>{node.label}</h3>
        <div key={node.id}>
          <p>{node.detail}</p>
          <p><strong>{t('edgeCase')}</strong> {node.edgeCase}</p>
        </div>
      </div>
      <footer className={styles.foot}>
        <span>{t('verified')}</span>
        {!nda && diagram.sources.map(source => (
          <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label} <ArrowIcon direction="up-right" /></a>
        ))}
      </footer>
    </section>
  );
}
