'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import styles from './Method.module.css';

function sample(image: HTMLImageElement, size: number) {
  const buffer = document.createElement('canvas');
  buffer.width = buffer.height = size;
  const ctx = buffer.getContext('2d');
  if (!ctx) return [];
  ctx.drawImage(image, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const points: { x: number; y: number; depth: number; radius: number; spread: number }[][] = [[], [], []];
  for (let i = 0; i < pixels.length; i += 4) {
    const light = pixels[i + 2];
    if (light < 40) continue;
    const x = (i / 4 % size) / size - .5;
    const y = Math.floor(i / 4 / size) / size - .5;
    const seed = Math.sin(i * 73.11) * 9731;
    const depth = (seed - Math.floor(seed)) * 2 - 1;
    const color = light > pixels[i] + 45 ? 0 : light > 202 ? 1 : 2;
    points[color].push({ x, y, depth, radius: (.12 + light / 293) / size, spread: depth ** 5 });
  }
  return points;
}

export function Signal({ mode }: { mode: 'rest' | 'delayed' | 'fast' }) {
  const image = useRef<HTMLImageElement>(null);
  const field = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const cloud = useRef<{ size: number; points: ReturnType<typeof sample> } | null>(null);
  const entered = useRef(false);

  useEffect(() => {
    const canvas = field.current!;
    const heart = image.current!;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const palette = getComputedStyle(canvas);
    const signal = palette.getPropertyValue('--portfolio-signal');
    const ink = palette.getPropertyValue('--portfolio-blue');
    const paper = palette.getPropertyValue('--portfolio-paper');
    const colors = [ink, signal, paper];
    const pending = mode !== 'rest';
    let width = 0, height = 0, side = 0, frame = 0;
    const from = progress.current;
    const start = performance.now();
    const duration = mode === 'delayed' ? 3000 : mode === 'fast' ? 1000 : 950;
    const section = canvas.closest('section')!;
    let targetX = 0, targetY = 0, xPos = 0, yPos = 0;
    let visible = false, intro = -Infinity;
    let pointerX = 0, pointerY = 0, intensity = 0, targetIntensity = 0;

    function point(event: PointerEvent) {
      if (motion.matches || !visible || !side) return;
      const released = event.type === 'pointerleave' || event.type === 'pointercancel' ||
        (event.type === 'pointerup' && event.pointerType !== 'mouse');
      const rect = canvas.getBoundingClientRect();
      targetX = released ? 0 : (event.clientX - rect.left) / rect.width - .5;
      targetY = released ? 0 : (event.clientY - rect.top) / rect.height - .5;
      if (!released) {
        pointerX = targetX * width / side;
        pointerY = targetY * height / side;
      }
      targetIntensity = !released && Math.abs(pointerX) < .48 && Math.abs(pointerY) < .56 ? 1 : 0;
      if (targetIntensity) intro = -Infinity;
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw(now: number) {
      if (!visible || !side) return;
      const t = motion.matches ? 1 : Math.min(1, Math.max(0, now - start) / duration);
      frame = 0;
      xPos += (targetX - xPos) * .14;
      yPos += (targetY - yPos) * .14;
      intensity += (targetIntensity - intensity) * .16;
      const sweep = Math.min(1, Math.max(0, now - intro) / 1600);
      const lens = pending || motion.matches ? 0 : (sweep < 1 ? Math.sin(Math.PI * sweep) : intensity);
      const cx = sweep < 1 ? sweep - .5 : pointerX;
      const cy = sweep < 1 ? .23 - sweep * .5 : pointerY;
      const travel = pending ? (1 - Math.cos(t * Math.PI)) / 2 : 1 - (1 - t) ** 3;
      const amount = progress.current = from + (Number(pending) - from) * travel;
      const pulse = Math.sin(amount * Math.PI);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);

      // Each strand twists about the same axis. The wave collapses as the clock runs out.
      const strands = width < 700 ? 20 : 32;
      for (let line = strands; line >= 0; line--) {
        const angle = line / strands * Math.PI;
        ctx.beginPath();
        for (let i = -100; i <= 100; i++) {
          const u = i / 100;
          const phase = angle + u * 7 + amount * 6 + xPos * 2 + (1 - sweep) * 2.5;
          const envelope = Math.sin(u * 6 + .4) * .085 + .105;
          const wave = Math.sin(u * 7 + .6 + amount * 4 + xPos) * .15;
          const ridge = (Math.abs(u) - t * 1.35) * 11;
          const impulse = pending ? 0 : from * Math.exp(-ridge * ridge) * .21;
          const y = (wave + Math.cos(phase) * envelope + yPos * Math.cos(u * 5) * .22) * (1 - amount * .94) - impulse;
          ctx.lineTo(u * width / 2, (y + .04 + u * .04) * side);
        }
        ctx.strokeStyle = line === 0 ? signal : ink;
        ctx.globalAlpha = line === 0 ? 1 : .45 + .48 * Math.sin(angle);
        ctx.lineWidth = line === 0 ? 1.7 : 1.15;
        ctx.stroke();
      }

      // The cloud keeps the luminance of the actual result, including the blue cables.
      const points = cloud.current?.points;
      const scanning = lens > .005 && amount < .05 && points?.length;
      if (points?.length && (amount > 0 || scanning)) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, amount * 4 + lens);
        for (const [index, layer] of points.entries()) {
          ctx.fillStyle = colors[index];
          for (const point of layer) {
            const { x, y, depth, spread } = point;
            const distance = (x - cx) ** 2 + (y - cy) ** 2;
            if (!amount && distance > .044) continue;
            const pull = scanning ? Math.max(0, 1 - distance / .044) * lens : 0;
            const drift = pulse * spread + pull * depth * .14;
            const zoom = 1 + depth * amount * .038;
            const px = x * zoom + xPos * depth * .08 + drift * (x < cx ? -.68 : .68);
            const py = y * (zoom - pulse * .13) + yPos * depth * .055 + drift * Math.sin(x * 9 + amount * 7) * .14;
            const radius = side * point.radius;
            ctx.fillRect(px * side, py * side, radius * (1 + Math.abs(drift) * 4), radius);
          }
        }
      }
      heart.style.opacity = String(1 - amount * (points?.length ? .96 : .6));
      heart.style.maskImage = scanning
        ? `radial-gradient(circle at ${50 + cx * 100}% ${50 + cy * 100}%, transparent ${lens * 12}%, black ${lens * 31}%)`
        : '';
      heart.style.transform = `translate(${xPos * 5}%, ${yPos * 4}%) rotate(${xPos * 9}deg)`;
      ctx.restore();
      if (sweep < 1 || (t < 1 && from !== Number(pending)) ||
        Math.abs(targetX - xPos) + Math.abs(targetY - yPos) + Math.abs(targetIntensity - intensity) > .002) {
        frame = requestAnimationFrame(draw);
      }
    }

    function refresh() {
      cancelAnimationFrame(frame);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      side = heart.offsetWidth;
      const ratio = Math.min(devicePixelRatio, 2, 2200 / width);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
      if (motion.matches) {
        targetX = targetY = xPos = yPos = intensity = targetIntensity = 0;
        intro = -Infinity;
      }
      const size = width < 700 ? 112 : 174;
      if (visible && heart.naturalWidth && cloud.current?.size !== size) {
        cloud.current = { size, points: sample(heart, size) };
      }
      if (visible && heart.naturalWidth && !entered.current) {
        entered.current = true;
        if (!motion.matches && !pending) intro = performance.now();
      }
      draw(performance.now());
    }

    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) refresh();
      else cancelAnimationFrame(frame);
    });
    visibility.observe(canvas);
    heart.addEventListener('load', refresh);
    const events = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave'] as const;
    for (const event of events) section.addEventListener(event, point);
    motion.addEventListener('change', refresh);
    return () => {
      observer.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      heart.removeEventListener('load', refresh);
      for (const event of events) section.removeEventListener(event, point);
      motion.removeEventListener('change', refresh);
    };
  }, [mode]);

  return (
    <div className={styles.signal} aria-hidden="true">
      <canvas ref={field} />
      <Image ref={image} alt="" draggable={false} unoptimized src="/images/pass-heart.webp" width={780} height={780} />
    </div>
  );
}
