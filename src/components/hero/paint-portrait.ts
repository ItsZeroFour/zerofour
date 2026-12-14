// Fragments of this site's rendering code form the type texture.
const source = [
  'const [site, projects] = await Promise.all([getSite(locale), getProjects(locale)]);',
  'export function CodePortrait() { const scene = useRef<HTMLDivElement>(null);',
  '<Hero site={site} projects={projects} /><Work projects={projects} />',
  'const [code, setCode] = useState(false); onClick={() => select(!code)}',
  'const glyphs = Array.from(word.toUpperCase(), char => letters[char]);',
  'const width = glyphs.reduce((sum, [advance]) => sum + advance + gap, -gap);',
  'const pixels = ctx.getImageData(0, 0, cols, rows).data; ctx.fillText(source[i % source.length], x, y);',
].join(' ');

function typeset(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const cols = 180, rows = 120;
  canvas.width = cols;
  canvas.height = rows;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, cols, rows);
  const pixels = ctx.getImageData(0, 0, cols, rows).data;
  canvas.width = cols * 8;
  canvas.height = rows * 12;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = '#020b29';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = 'bold 13px monospace';
  ctx.textBaseline = 'top';
  const palette = ['#142566', '#1d47bd', '#467dff', '#6fa6ff', '#9bcfff', '#cbecff', '#f9ffff'];
  for (let i = 0; i < cols * rows; i++) {
    if (pixels[i * 4 + 3] < 30) continue;
    const value = pixels[i * 4];
    const x = (i % cols) * 8;
    const y = Math.floor(i / cols) * 12;
    ctx.fillStyle = palette[Math.min(6, Math.floor(value / 32))];
    ctx.fillText(source[i % source.length], x, y);
  }
  ctx.globalAlpha = .54;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function paintPortrait(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const print = typeset(image);
  const ctx = canvas.getContext('2d');
  if (!ctx || !print) return;
  const size = print.width;
  canvas.width = canvas.height = size;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, progress = 0, target = 0;
  let x = .5, y = .32, aimX = x, aimY = y, radius = 0, hovering = false;
  let visible = true, touched = false;
  const intro = performance.now();

  function wake() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }

  const draw = (now: number) => {
    frame = 0;
    const dt = last ? Math.min(now - last, 60) : 16;
    last = now;
    const step = reduced.matches ? 1 : dt / 520;
    progress += Math.max(-step, Math.min(step, target - progress));
    const hover = hovering && !reduced.matches ? .15 : 0;
    radius += (hover - radius) * (reduced.matches ? 1 : 1 - Math.exp(-dt / 65));
    const follow = 1 - Math.exp(-dt / 44);
    x += (aimX - x) * follow;
    y += (aimY - y) * follow;
    const preview = !reduced.matches && !touched && now - intro < 1350;
    const sweep = preview ? Math.sin(Math.max(0, now - intro - 400) / 950 * Math.PI) : 0;
    ctx.clearRect(0, 0, size, size);
    if (progress === 1) ctx.drawImage(print, 0, 0);
    if ((progress && progress < 1) || radius > .001 || sweep) {
      // Stagger the scan by whole rows of type so the letters stay sharp.
      for (let row = 0; row < 60; row++) {
        const v = (row + .5) / 60;
        const stagger = .5 + .5 * Math.sin(row * 71);
        const reveal = Math.min(1, Math.max(0, progress * 2.2 - v * .9 - stagger * .3));
        const dy = (v - y) / (radius || 1);
        const lens = radius * Math.sqrt(Math.max(0, 1 - dy * dy)) * (.68 + .46 * stagger);
        const echo = Math.max(0, 1 - Math.abs(v - .32) * 7) * sweep * (.08 + .18 * stagger);
        const left = Math.max(0, Math.round((x - lens - echo) * size));
        const width = Math.min(size, Math.round((x + lens + echo) * size)) - left;
        const top = row * 24;
        if (progress === 1) {
          if (width > 0) ctx.clearRect(left, top, width, 24);
        } else {
          const end = Math.round(reveal * size);
          if (end > 0) ctx.drawImage(print, 0, top, end, 24, 0, top, end, 24);
          if (width > 0 && !progress) ctx.drawImage(print, left, top, width, 24, left, top, width, 24);
        }
      }
    }
    const following = hover && Math.abs(aimX - x) + Math.abs(aimY - y) > .001;
    if (progress !== target || following || Math.abs(radius - hover) > .001 || preview) wake();
    else last = 0;
  };

  wake();
  return {
    select(code: boolean) {
      target = Number(code);
      touched = true;
      hovering = false;
      radius = 0;
      wake();
    },
    setVisible(value: boolean) {
      visible = value;
      if (value) wake();
      else {
        cancelAnimationFrame(frame);
        frame = last = radius = 0;
        hovering = false;
      }
    },
    track(u: number, v: number) {
      if (reduced.matches || progress !== target) return;
      if (!hovering) { x = u; y = v; }
      aimX = u;
      aimY = v;
      hovering = touched = true;
      wake();
    },
    leave() { hovering = false; wake(); },
    dispose() { cancelAnimationFrame(frame); },
  };
}
