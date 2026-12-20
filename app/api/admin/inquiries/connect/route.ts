import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function sendBrevo(opts: {
  apiKey: string
  senderEmail: string
  senderName: string
  toEmail: string
  toName: string
  replyTo?: string
  subject: string
  htmlContent: string
}) {
  const payload: Record<string, any> = {
    sender: { name: opts.senderName, email: opts.senderEmail },
    to: [{ email: opts.toEmail, name: opts.toName || opts.toEmail }],
    subject: opts.subject,
    htmlContent: opts.htmlContent,
  }
  if (opts.replyTo) {
    payload.replyTo = { email: opts.replyTo }
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': opts.apiKey,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Brevo ${res.status}: ${text.slice(0, 180)}`)
  }
  return res.json()
}

export async function POST(request: NextRequest) {
  const brevoApiKey = process.env.BREVO_API_KEY?.trim()
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'support@celorisdesigns.com'
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Celoris Designs LLP'

  if (!brevoApiKey) {
    return NextResponse.json({ error: 'BREVO_API_KEY is not configured.' }, { status: 500 })
  }

  try {
    const body = await request.json()
    const leadId = String(body?.leadId || '').trim()
    const trainerName = String(body?.trainerName || 'Celoris Trainer').trim()
    const trainerEmail = String(body?.trainerEmail || '').trim().toLowerCase()
    const studentName = String(body?.studentName || 'Student').trim()
    const studentEmail = String(body?.studentEmail || '').trim().toLowerCase()
    const course = String(body?.course || 'Training Inquiry').trim()
    const mode = String(body?.mode || 'Online').trim()
    const location = String(body?.location || 'Remote').trim()
    const budget = String(body?.budget || '').trim()
    const requirement = String(body?.requirement || '').trim()

    if (!trainerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trainerEmail)) {
      return NextResponse.json(
        { error: 'This trainer does not have a valid email address on record.' },
        { status: 400 }
      )
    }

    const sentTo: string[] = []

    // 1. Send Shortlist / Connection Email to Trainer
    const trainerHtml = `
      <div style="background:#EFECE6;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0D1117;">
        <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #DFDAD0;border-radius:8px;overflow:hidden;">
          <div style="height:4px;background:#059669;"></div>
          <div style="padding:20px 24px;border-bottom:1px solid #E5E1D8;">
            <img src="https://celorisdesigns.com/celoris-logo-dark.png" alt="Celoris Designs LLP" width="132" style="display:block;border:0;height:auto;" />
          </div>
          <div style="padding:24px;">
            <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#059669;">
              Trainer Shortlisted · Student Match
            </div>
            <h1 style="font-family:Georgia,serif;font-size:22px;color:#0D1117;margin:8px 0 12px;">
              Hi ${escapeHtml(trainerName)}, you've been selected for ${escapeHtml(studentName)}'s inquiry!
            </h1>
            <p style="font-size:14px;color:#374151;line-height:1.6;margin:0 0 16px;">
              Our team reviewed your application and shortlisted you to connect with this student for a demo / 1-on-1 session on Celoris (0% commission).
            </p>
            <div style="background:#F7F5F0;border:1px solid #E5E1D8;border-radius:10px;padding:16px;margin-bottom:18px;font-size:13.5px;line-height:1.6;">
              <div><strong>Student:</strong> ${escapeHtml(studentName)}</div>
              <div><strong>Course:</strong> ${escapeHtml(course)}</div>
              <div><strong>Mode &amp; City:</strong> ${escapeHtml(mode)} · ${escapeHtml(location)}</div>
              ${budget ? `<div><strong>Budget:</strong> ${escapeHtml(budget)}</div>` : ''}
              ${requirement ? `<div style="margin-top:6px;"><strong>Goal:</strong> ${escapeHtml(requirement)}</div>` : ''}
              ${studentEmail ? `<div style="margin-top:6px;"><strong>Student Email:</strong> ${escapeHtml(studentEmail)}</div>` : ''}
            </div>
            <p style="font-size:13.5px;color:#374151;line-height:1.6;margin:0 0 18px;">
              <strong>Next Step:</strong> Reply directly to this email with your available demo slots (date &amp; time) and proposed syllabus outline so we can confirm the first session immediately.
            </p>
            <a href="https://celorisdesigns.com/teach/dashboard/trainer/enquiries" style="display:inline-block;background:#0D1117;color:#FFFFFF;font-size:13px;font-weight:700;padding:10px 18px;border-radius:6px;text-decoration:none;">
              Open Trainer Dashboard →
            </a>
          </div>
          <div style="background:#0B0F14;padding:16px 24px;text-align:center;color:#9CA3AF;font-size:11px;">
            Celoris Designs LLP · support@celorisdesigns.com
          </div>
        </div>
      </div>`

    await sendBrevo({
      apiKey: brevoApiKey,
      senderEmail,
      senderName,
      toEmail: trainerEmail,
      toName: trainerName,
      replyTo: senderEmail,
      subject: `Shortlisted on Celoris: ${studentName} — ${course}`,
      htmlContent: trainerHtml,
    })
    sentTo.push(trainerEmail)

    // 2. If the student has a valid email on record, introduce their trainer too
    if (studentEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
      const studentHtml = `
        <div style="background:#EFECE6;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0D1117;">
          <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #DFDAD0;border-radius:8px;overflow:hidden;">
            <div style="height:4px;background:#059669;"></div>
            <div style="padding:20px 24px;border-bottom:1px solid #E5E1D8;">
              <img src="https://celorisdesigns.com/celoris-logo-dark.png" alt="Celoris Designs LLP" width="132" style="display:block;border:0;height:auto;" />
            </div>
            <div style="padding:24px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#059669;">
                Verified Trainer Matched
              </div>
              <h1 style="font-family:Georgia,serif;font-size:22px;color:#0D1117;margin:8px 0 12px;">
                Hi ${escapeHtml(studentName)}, meet your Celoris Trainer for ${escapeHtml(course)}!
              </h1>
              <p style="font-size:14px;color:#374151;line-height:1.6;margin:0 0 16px;">
                We've matched your learning inquiry with <strong>${escapeHtml(trainerName)}</strong>, a verified instructor on Celoris.
              </p>
              <div style="background:#F7F5F0;border:1px solid #E5E1D8;border-radius:10px;padding:16px;margin-bottom:18px;font-size:13.5px;line-height:1.6;">
                <div><strong>Trainer:</strong> ${escapeHtml(trainerName)}</div>
                <div><strong>Course:</strong> ${escapeHtml(course)} (${escapeHtml(mode)})</div>
              </div>
              <p style="font-size:13.5px;color:#374151;line-height:1.6;margin:0;">
                Simply reply to this email with your preferred demo timing and our team will schedule your first session right away.
              </p>
            </div>
            <div style="background:#0B0F14;padding:16px 24px;text-align:center;color:#9CA3AF;font-size:11px;">
              Celoris Designs LLP · support@celorisdesigns.com
            </div>
          </div>
        </div>`

      await sendBrevo({
        apiKey: brevoApiKey,
        senderEmail,
        senderName,
        toEmail: studentEmail,
        toName: studentName,
        replyTo: senderEmail,
        subject: `Your Celoris Trainer Match for ${course}: ${trainerName}`,
        htmlContent: studentHtml,
      })
      sentTo.push(studentEmail)
    }

    // 3. Mark lead as 'contacted' if currently 'open'
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (leadId && url && key) {
      const admin = createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
      await admin
        .from('leads')
        .update({ status: 'contacted' })
        .eq('id', leadId)
        .eq('status', 'open')
    }

    return NextResponse.json({ ok: true, sentTo })
  } catch (err: any) {
    console.error('[POST /api/admin/inquiries/connect]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to send connection email' },
      { status: 500 }
    )
  }
}
