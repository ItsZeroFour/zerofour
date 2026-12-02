type Direction = 'up-right' | 'down-right' | 'down-left' | 'down' | 'swap';

const paths: Record<Direction, string> = {
  'up-right': 'M5 19 19 5 M7 5h12v12',
  'down-right': 'M5 5 19 19 M19 7v12H7',
  'down-left': 'M19 5 5 19 M5 7v12h12',
  down: 'M12 4v16 M5 13l7 7 7-7',
  swap: 'M4 8h16 m-4-4 4 4-4 4 M20 16H4 m4-4-4 4 4 4',
};

export function ArrowIcon({ direction }: { direction: Direction }) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" focusable="false">
      <path d={paths[direction]} />
    </svg>
  );
}
