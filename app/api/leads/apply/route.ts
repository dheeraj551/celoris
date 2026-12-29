import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createRouteClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

const MAX_APPLICANTS = 3
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://celorisdesigns.com').replace(/\/$/, '')

function escHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function sendTrainerApplyConfirmationEmail(opts: {
  toEmail: string
  toName: string
  studentFirstName: string
  course: string
  location: string
  mode: string
  budget: string
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim()
  if (!apiKey || !opts.toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(opts.toEmail)) {
    return
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'support@celorisdesigns.com'
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Celoris Trainer Desk'
  const firstName = (opts.toName || '').trim().split(/\s+/)[0] || 'Trainer'
  const inboxUrl = `${SITE}/teach/dashboard/trainer/inbox`
  const profileUrl = `${SITE}/teach/dashboard/trainer/profile`

  const htmlContent = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F4F1EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F1EA;padding:28px 14px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E5E1D8;">
          <tr>
            <td style="background:#0B0F14;padding:22px 28px;border-bottom:3px solid #10B981;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left">
                    <img src="${SITE}/celoris-logo.png" alt="Celoris" height="28" style="display:block;height:28px;width:auto;" />
                  </td>
                  <td align="right" style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#34D399;">
                    APPLICATION RECEIVED
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 10px;font-size:15px;color:#374151;">Hi ${escHtml(firstName)},</p>
              <h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:23px;line-height:1.25;color:#0D1117;">
                You applied for ${escHtml(opts.course)}
              </h1>
              <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#4B5563;">
                Your trainer application for <strong>${escHtml(opts.studentFirstName)}</strong> (${escHtml(opts.mode)} · ${escHtml(opts.location)} · ${escHtml(opts.budget)}) has been submitted successfully.
              </p>

              <!-- Clear Next-Steps Highlight Box -->
              <div style="background:#0B0F14;color:#FFFFFF;border-radius:12px;padding:18px 20px;margin:0 0 20px;">
                <div style="font-size:10px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#34D399;margin-bottom:6px;">
                  WHAT HAPPENS NEXT
                </div>
                <div style="font-size:14px;line-height:1.6;color:#F3F4F6;">
                  <strong>Please wait until the student gives a response.</strong> You will receive the student&apos;s reply directly inside your <strong>Celoris Trainer Inbox</strong> — no need to chase or follow up externally.
                </div>
              </div>

              <div style="background:#F9F7F2;border-left:3px solid #10B981;padding:14px 16px;border-radius:6px;margin-bottom:18px;font-size:13px;line-height:1.65;color:#374151;">
                <div style="font-weight:700;color:#0D1117;margin-bottom:6px;">Your 3-Step Celoris Teaching Flow:</div>
                <div><strong>1. Student Reviews Up to 3 Trainers:</strong> Every inquiry is strictly capped at 3 trainers for fair conversion.</div>
                <div><strong>2. Reply Arrives in Your Inbox:</strong> When the student responds, it lands straight in your Celoris Trainer Inbox.</div>
                <div><strong>3. Teach &amp; Keep 100% of Fees:</strong> Schedule your 1-on-1 demo/class in Celoris Live Classroom (0% commission — flat ₹100/hr classroom credit only when booked).</div>
              </div>

              <!-- Complete Your Trainer Profile Checklist -->
              <div style="background:#ECFDF5;border:1px solid #A7F3D0;padding:14px 16px;border-radius:10px;margin-bottom:22px;font-size:13px;line-height:1.6;color:#065F46;">
                <div style="font-weight:800;color:#064E3B;margin-bottom:4px;">Pro Tip — Complete Your Trainer Profile to Get Picked First:</div>
                <div>Students compare profiles before replying. Make sure your <a href="${escHtml(profileUrl)}" style="color:#047857;font-weight:700;text-decoration:underline;">Trainer Profile</a> has a clear <strong>profile photo</strong>, your <strong>education qualification</strong>, and at least <strong>5–10 verified student reviews</strong> (use the "Ask for Reviews" button inside your profile).</div>
              </div>

              <div style="text-align:center;margin-bottom:18px;">
                <a href="${escHtml(inboxUrl)}" style="display:inline-block;background:#10B981;color:#0B0F14;font-size:13px;font-weight:800;padding:12px 22px;border-radius:8px;text-decoration:none;margin:0 6px 8px;">
                  Open Trainer Inbox →
                </a>
                <a href="${escHtml(profileUrl)}" style="display:inline-block;background:#0B0F14;color:#FFFFFF;font-size:13px;font-weight:800;padding:12px 22px;border-radius:8px;text-decoration:none;margin:0 6px 8px;">
                  Complete Trainer Profile
                </a>
              </div>

              <p style="margin:0;font-size:12.5px;color:#6B7280;text-align:center;">
                Questions? Message Celoris Support on <a href="https://wa.me/919084718101" style="color:#059669;font-weight:700;text-decoration:none;">WhatsApp (+91 90847 18101)</a>.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#F9F7F2;padding:16px 28px;border-top:1px solid #E5E1D8;font-size:11.5px;color:#6B7280;text-align:center;">
              Celoris Designs LLP · 0% Commission Trainer Network · <a href="${SITE}/teach" style="color:#059669;text-decoration:none;">celorisdesigns.com/teach</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: opts.toEmail, name: opts.toName || firstName }],
        replyTo: { email: 'support@celorisdesigns.com', name: 'Celoris Support' },
        subject: `Application Received: ${opts.course} — Next Steps | Celoris`,
        htmlContent,
      }),
    })
    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      console.error('[TrainerApplyEmail] Brevo error:', res.status, errText)
    }
  } catch (err) {
    console.error('[TrainerApplyEmail] Send failed:', err)
  }
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function GET(request: NextRequest) {
  const admin = getAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  try {
    const rawIds = request.nextUrl.searchParams.get('leadIds') || ''
    const leadIds = rawIds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    let trainerId = request.nextUrl.searchParams.get('trainerId')?.trim() || ''
    if (!trainerId) {
      try {
        const supabase = await createRouteClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (user?.id) trainerId = user.id
      } catch {
        // Optional session lookup
      }
    }

    if (leadIds.length === 0) {
      return NextResponse.json({ counts: {}, appliedLeadIds: [], maxApplicants: MAX_APPLICANTS })
    }

    const { data, error } = await admin
      .from('lead_applications')
      .select('lead_id, trainer_id')
      .in('lead_id', leadIds)

    if (error) throw error

    const counts: Record<string, number> = {}
    const appliedSet = new Set<string>()

    for (const row of data || []) {
      counts[row.lead_id] = (counts[row.lead_id] || 0) + 1
      if (trainerId && row.trainer_id === trainerId) {
        appliedSet.add(row.lead_id)
      }
    }

    return NextResponse.json({
      counts,
      appliedLeadIds: Array.from(appliedSet),
      maxApplicants: MAX_APPLICANTS,
    })
  } catch (err: any) {
    console.error('[GET /api/leads/apply]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to load application counts' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const admin = getAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  try {
    const body = await request.json()
    const leadId = String(body?.leadId || '').trim()
    let trainerId = String(body?.trainerId || '').trim()
    let trainerName = String(body?.trainerName || '').trim()
    let trainerEmail = String(body?.trainerEmail || '').trim()

    // Prefer authenticated session user when available
    try {
      const supabase = await createRouteClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.id) {
        trainerId = user.id
        if (!trainerEmail && user.email) trainerEmail = user.email
        if (!trainerName) {
          trainerName =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.email?.split('@')[0] ||
            'Trainer'
        }
      }
    } catch {
      // Fall back to request body if route cookies unavailable
    }

    if (!leadId) {
      return NextResponse.json({ error: 'leadId is required' }, { status: 400 })
    }
    if (!trainerId) {
      return NextResponse.json(
        { error: 'Please sign in as a trainer to apply to this enquiry.' },
        { status: 401 }
      )
    }

    const { data, error } = await admin.rpc('apply_trainer_to_lead', {
      p_lead_id: leadId,
      p_trainer_id: trainerId,
      p_trainer_name: trainerName || 'Trainer',
      p_trainer_email: trainerEmail || null,
    })

    if (error) throw error

    const result = (data || {}) as {
      ok?: boolean
      closed?: boolean
      alreadyApplied?: boolean
      appliedCount?: number
      maxApplicants?: number
      status?: string
      autoClosed?: boolean
      error?: string
    }

    if (!result.ok) {
      return NextResponse.json(result, { status: result.closed ? 409 : 400 })
    }

    // On a fresh application, automatically drop a next-steps confirmation into the trainer's Inbox
    // AND send an automatic confirmation email so the trainer knows exactly what happens next.
    if (!result.alreadyApplied) {
      try {
        const { data: leadRow } = await admin
          .from('leads')
          .select('name, course, location, mode, budget')
          .eq('id', leadId)
          .maybeSingle()

        const studentFirstName =
          String(leadRow?.name || 'Student').trim().split(/\s+/)[0] || 'Student'
        const course = String(leadRow?.course || '1-on-1 Training').trim()
        const location = String(leadRow?.location || 'India').trim()
        const mode = String(leadRow?.mode || 'Online').trim()
        const budget = String(leadRow?.budget || 'Direct Fee').trim()

        // 1. Insert confirmation message into Trainer Inbox (public.inbox_messages)
        await admin.from('inbox_messages').insert([
          {
            trainer_id: trainerId,
            sender_name: 'Celoris Trainer Desk',
            sender_email: 'support@celorisdesigns.com',
            subject: `Application Submitted: ${course} (${studentFirstName})`,
            body: `Your application for ${course} (${studentFirstName} · ${mode}, ${location}) has been received.\n\nPlease wait until the student gives a response — you will receive the student's reply directly inside this same Celoris Inbox.\n\nWhile you wait — boost your chances of getting picked:\n• Complete your Trainer Profile (/teach/dashboard/trainer/profile)\n• Upload a clear profile photo & add your education qualification\n• Collect 5–10 verified student reviews using the "Ask for Reviews" link in your profile\n\nOnce the student replies, schedule your 1-on-1 demo/class in Celoris Live Classroom (0% commission — keep 100% of your fees; flat ₹100/hr classroom credit only when booked). Need help? WhatsApp Celoris Support: +91 90847 18101.`,
            status: 'unread',
            message_type: 'system',
          },
        ])

        // 2. Send automatic Brevo confirmation email to the trainer
        if (trainerEmail) {
          await sendTrainerApplyConfirmationEmail({
            toEmail: trainerEmail,
            toName: trainerName || 'Trainer',
            studentFirstName,
            course,
            location,
            mode,
            budget,
          })
        }
      } catch (notifyErr) {
        console.error('[POST /api/leads/apply] Post-apply notification error:', notifyErr)
      }
    }

    return NextResponse.json(result)
  } catch (err: any) {
    console.error('[POST /api/leads/apply]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to submit application' },
      { status: 500 }
    )
  }
}
