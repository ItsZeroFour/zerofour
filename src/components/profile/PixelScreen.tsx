import styles from './Profile.module.css';

function Team() {
  return (
    <>
      <g fill="#889aff">
        <path d="M56 19h23v2h4v3h2v18h-2v3h-5v7h-3v-3h-3v-2H56v-2h-4v-3h-2V24h2v-3h4z" />
        <path fill="#161940" d="M58 29h3v6h-3zm13 0h3v6h-3zM62 36h2v2h5v-2h2v3h-2v1h-5v-1h-2z" />
      </g>
      <g fill="currentColor">
        <path stroke="#09091a" strokeWidth="2" d="M23 10h26v2h4v3h2v20h-2v3h-4v2H31v3h-3v3h-3v2h-3V38h-4v-3h-2V15h2v-3h5z" />
        <path fill="#151509" d="M27 19h4v7h-4zm15 0h4v7h-4zM30 28h3v2h8v-2h3v3h-3v2h-8v-2h-3z" />
      </g>
      <path className={styles.heart} fill="#ff647f" d="M61 5h2V3h4v2h2V3h4v2h2v5h-2v2h-2v2h-2v2h-2v-2h-2v-2h-2v-2h-2z" />
    </>
  );
}

function Code() {
  return (
    <>
      <path fill="#879bff" fillRule="evenodd" d="M24 7h52v2h3v37h-3v3H24v-3h-3V9h3zM24 17v29h52V17z" />
      <path fill="#090912" d="M26 11h3v3h-3zm5 0h3v3h-3zm5 0h3v3h-3z" />
      <path d="M38 24h4v4h-4v3h-4v2h4v3h4v4h-4v-3h-4v-3h-4v-4h4v-3h4zM52 22h4v5h-2v5h-2v5h-2v5h-4v-5h2v-5h2v-5h2zM60 24h4v3h4v3h4v4h-4v3h-4v3h-4v-4h4v-3h4v-2h-4v-3h-4z" />
      <path className={styles.cursor} stroke="#080912" strokeWidth="1.5" fill="#fafaff" d="M69 36h3v3h3v3h3v3h3v3h-6v3h2v5h-4v-4h-2v-2h-2z" />
    </>
  );
}

function Rocket() {
  return (
    <g className={styles.rocket}>
      <path fill="#8298ff" d="M45 18H33v3h-4v4h-3v4h12v-3h7zm15 13v13h-3v4h-4v3h-4V38h3v-7z" />
      <path d="M35 32h3v-6h4v-5h4v-4h4v-4h5v-3h6V7h12v12h-3v6h-3v5h-4v4h-4v4h-5v4h-6v3h-4v-4h-3v-3h-3v-3h-3z"/>
      <path fill="#0b0b21" d="M53 19h3v-2h7v3h2v7h-3v2h-7v-2h-2z" />
      <path fill="#92bbff" d="M56 21h2v-1h3v2h1v3h-2v1h-3v-1h-1z" />
      <path fill="#ff716c" d="M31 38h4v4h4v4h-3v3h-6v3h-6v-5h3v-5h4z" />
      <path fill="#fff689" d="M31 44h3v2h-3v2h-2v-2h2z" />
    </g>
  );
}

const scenes = { team: Team, code: Code, release: Rocket, growth: Code };

export function PixelScreen({ stage }: { stage: keyof typeof scenes }) {
  const Scene = scenes[stage];
  return (
    <span className={styles.screen} aria-hidden="true">
      <svg viewBox="0 0 100 80" fill="currentColor">
        <g className={styles.stars}>
          <path d="M4 35h3v-3h2v3h3v2H9v3H7v-3H4zm80-24h3V8h2v3h3v2h-3v3h-2v-3h-3zM46 51h2v-2h2v2h2v2h-2v2h-2v-2h-2z" />
          <path fill="#b9c9ff" d="M10 19h2v2h-2zM5 50h3v3H5zm85-23h2v2h-2zm-6 22h3v3h-3zM37 3h2v2h-2zM25 55h2v2h-2zm47-1h2v2h-2z"/>
        </g>
        <g key={stage} className={styles.scene}><Scene /></g>
        <g className={styles.enter} fillRule="evenodd">
          <path d="M25 61h50v2h2v12h-2v2H25v-2h-2V63h2zM25 63v12h50V63z"/>
          <path transform="translate(30 65)" d="M0 0h5v1.5H1.5V3H4v1.5H1.5V6H5v1.5H0zM7 0h1.5v2H10v2h1V0h1.5v7.5H11v-2H9.5V4H8.5v3.5H7zM14 0h6v1.5h-2.25v6h-1.5v-6H14zM22 0h5v1.5h-3.5V3H26v1.5h-2.5V6H27v1.5h-5zM29 0h4v1h1.5v3H33v1h1v1h1v1.5h-2V6h-1V5h-1.5v2.5H29zm1.5 1.5v2H33v-2z" />
          <path d="M69 65h2v6h-4v2l-3.5-3 3.5-3v2h2z" transform="translate(2 0)" />
        </g>
      </svg>
    </span>
  );
}
