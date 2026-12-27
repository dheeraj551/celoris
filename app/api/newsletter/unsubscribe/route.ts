import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseClientForServer } from '@/lib/supabase-client'

export const dynamic = 'force-dynamic'

function renderPage(title: string, message: string, ok = true): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — Celoris</title>
</head>
<body style="margin:0;padding:40px 16px;background:#0B0F14;color:#F3F4F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;box-sizing:border-box;">
  <div style="max-width:460px;width:100%;background:#11161D;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:32px;text-align:center;">
    <img src="https://celorisdesigns.com/celoris-logo.png" alt="Celoris" height="28" style="height:28px;margin-bottom:20px;" />
    <div style="display:inline-block;padding:4px 12px;border-radius:99px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;background:${ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'};color:${ok ? '#34D399' : '#FCA5A5'};margin-bottom:14px;">
      ${ok ? 'Unsubscribed' : 'Invalid Request'}
    </div>
    <h1 style="margin:0 0 10px;font-size:22px;color:#FFFFFF;">${title}</h1>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#9CA3AF;">${message}</p>
    <a href="https://celorisdesigns.com" style="display:inline-block;background:#10B981;color:#05070A;font-size:13px;font-weight:800;padding:10px 20px;border-radius:8px;text-decoration:none;">
      Return to Celoris
    </a>
  </div>
</body>
</html>`
  return new NextResponse(html, {
    status: ok ? 200 : 400,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

export async function GET(req: NextRequest) {
  try {
    const email = (req.nextUrl.searchParams.get('email') || '').trim().toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return renderPage('Invalid Unsubscribe Link', 'No valid email address was provided.', false)
    }

    const admin: any = createSupabaseClientForServer()
    const now = new Date().toISOString()

    const { data: existing } = await admin
      .from('newsletter_subscribers')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (existing?.id) {
      await admin
        .from('newsletter_subscribers')
        .update({ is_active: false, unsubscribed_at: now, updated_at: now })
        .eq('id', existing.id)
    } else {
      await admin.from('newsletter_subscribers').insert({
        email,
        is_active: false,
        unsubscribed_at: now,
        source: 'one_click_unsubscribe',
        updated_at: now,
      })
    }

    return renderPage(
      "You've been unsubscribed",
      `We have permanently removed <strong>${email.replace(/</g, '&lt;')}</strong> from The Celoris Dispatch. You will not receive any further daily newsletters from us.`,
      true
    )
  } catch (err) {
    console.error('[newsletter/unsubscribe] error:', err)
    return renderPage('Something went wrong', 'Please reply STOP or email support@celorisdesigns.com and we will remove you immediately.', false)
  }
}
