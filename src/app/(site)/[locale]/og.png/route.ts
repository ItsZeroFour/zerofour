import { hasLocale } from 'next-intl';
import { routing } from '@/i18n/routing';
import { getSite } from '@/lib/content';
import { shareImage } from '@/lib/og/image';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }));
}

export async function GET(_request: Request, { params }: RouteContext<'/[locale]/og.png'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return new Response(null, { status: 404 });
  return shareImage(await getSite(locale));
}
