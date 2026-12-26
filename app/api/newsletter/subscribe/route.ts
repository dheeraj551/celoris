import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseClientForServer } from '@/lib/supabase-client'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const email = String(body.email || '').trim().toLowerCase()
    const firstName = String(body.firstName || '').trim().slice(0, 80) || null
    const source = String(body.source || 'prompt_box').trim().slice(0, 60)

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const admin: any = createSupabaseClientForServer()
    const now = new Date().toISOString()

    const { data: existing } = await admin
      .from('newsletter_subscribers')
      .select('id, is_active')
      .eq('email', email)
      .maybeSingle()

    if (existing?.id) {
      await admin
        .from('newsletter_subscribers')
        .update({
          is_active: true,
          unsubscribed_at: null,
          updated_at: now,
        })
        .eq('id', existing.id)
    } else {
      const { error } = await admin.from('newsletter_subscribers').insert({
        email,
        first_name: firstName,
        is_active: true,
        subscription_date: now,
        audience_segment: 'both',
        source,
      })
      if (error) {
        console.error('[newsletter/subscribe] insert error:', error)
        return NextResponse.json({ error: 'Could not subscribe right now. Please try again.' }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[newsletter/subscribe] error:', err)
    return NextResponse.json({ error: 'Subscription failed.' }, { status: 500 })
  }
}
