/* eslint-disable @next/next/no-img-element -- ImageResponse renders embedded PNGs outside the browser. */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { MARK_PATH } from '@/components/brand/mark-path';
import type { SiteContent } from '../content-types';

type Case = { title: string; artwork?: string; stack?: string[] | null };

async function png(file: string, width: number) {
  const data = await sharp(join(process.cwd(), 'public/images', file)).resize(width).png().toBuffer();
  return `data:image/png;base64,${data.toString('base64')}`;
}

export async function shareImage(site: SiteContent, project?: Case) {
  const title = project?.title || site.name;
  const longest = Math.max(...title.split(/\s+/).map(word => word.length));
  const size = Math.min(108, 465 / Math.sqrt(title.length), 895 / longest);
  const [font, photo, record] = await Promise.all([
    readFile(join(process.cwd(), 'src/lib/og/GolosText-ExtraBold.ttf')),
    project ? project.artwork && png(project.artwork, 440) : png('andreev.webp', 670),
    project && png('record.webp', 540),
  ]);
  const stack = project?.stack?.slice(0, 3);
  if (stack && stack.join(' · ').length > 32) stack.pop();
  return new ImageResponse(
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      justifyContent: 'space-between', padding: 54, background: '#1341ea',
      color: '#f5f5f1', fontFamily: 'Golos', letterSpacing: '-0.02em',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', fontSize: 32 }}>
        <svg width="65" height="56" viewBox="0 0 116 100" style={{ marginRight: 22 }}>
          <path fill="#f8ff66" fillRule="evenodd" d={MARK_PATH} />
        </svg>
        {project ? site.name : 'ZeroFour'}
      </div>
      <div style={{ display: 'flex', width: 590, fontSize: size, lineHeight: 1.02, letterSpacing: '-0.026em' }}>
        {title}
      </div>
      <div style={{ display: 'flex', width: 590, fontSize: 34, color: '#f8ff66' }}>
        {stack?.join(' · ') || site.role}
      </div>
      {record && <img alt="" src={record} width={540} height={540}
        style={{ position: 'absolute', top: 45, right: photo ? -130 : 24 }} />}
      {photo && <img alt="" src={photo} width={project ? 388 : 670} height={project ? 485 : 670}
        style={project
          ? { position: 'absolute', top: 73, right: 143, transform: 'rotate(-8deg)' }
          : { position: 'absolute', top: 26, right: -54 }} />}
    </div>,
    { width: 1200, height: 630, fonts: [{ name: 'Golos', data: font, weight: 800 }] },
  );
}
