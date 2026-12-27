import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://celorisdesigns.com';
const CORE_URLS = [
  `${SITE_URL}/`,
  `${SITE_URL}/job-center`,
  `${SITE_URL}/teach`,
  `${SITE_URL}/learn`,
  `${SITE_URL}/social`,
  `${SITE_URL}/prompt-box`,
  `${SITE_URL}/llms.txt`,
  `${SITE_URL}/sitemap.xml`,
];

/**
 * 24/7 Automated Social Pulse & SEO/AIO Freshness Cron (every 6 hours).
 * - Warms the live /api/social/pulse endpoint so real milestones & daily polls stay instant.
 * - Verifies core SEO & AIO endpoints (/sitemap.xml, /llms.txt, /job-center, /teach, /learn).
 */
export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const results: Record<string, number | string> = {};

  // Warm /api/social/pulse
  try {
    const pulseRes = await fetch(`${SITE_URL}/api/social/pulse`, { cache: 'no-store' });
    results.socialPulse = pulseRes.status;
  } catch (err: any) {
    results.socialPulse = err?.message || 'error';
  }

  // Verify core SEO & AIO pages are returning HTTP 200
  await Promise.all(
    CORE_URLS.map(async (url) => {
      try {
        const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
        results[url.replace(SITE_URL, '') || '/'] = res.status;
      } catch {
        results[url.replace(SITE_URL, '') || '/'] = 'unreachable';
      }
    })
  );

  return NextResponse.json({
    ok: true,
    ranAt: new Date().toISOString(),
    dripSlot: Math.floor(Date.now() / (3 * 3600 * 1000)),
    checks: results,
  });
}
