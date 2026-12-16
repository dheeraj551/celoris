import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import { createSupabaseClientForServer } from '@/lib/supabase-client'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const DEFAULT_SHEET_ID = '1P_bf92IIMxEntVPuo8sqWtqXuveVI08-VfX_q8LkMH4'
const BREVO_DAILY_CAP = 300

function cleanText(val: unknown): string {
  return String(val ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
}

function cleanEmail(val: unknown): string {
  return cleanText(val)
    .replace(/^[:;\s]+/, '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

function normalizeCity(val: unknown): string {
  const s = cleanText(val)
  if (/^banglore$/i.test(s)) return 'Bengaluru'
  return s
}

function parseSkills(raw: unknown): string[] {
  return cleanText(raw)
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseMinSalary(budget: string): number {
  const m = budget.replace(/,/g, '').match(/\d+/)
  return m ? Number(m[0]) : 0
}

function inferBadge(title: string, skills: string[]): string {
  const hay = `${title} ${skills.join(' ')}`.toLowerCase()
  if (hay.includes('canva') || hay.includes('graphic') || hay.includes('illustrator') || hay.includes('photoshop') || hay.includes('branding')) {
    return 'Graphic Designer (Branding & Marketing Materials)'
  }
  if (hay.includes('content') || hay.includes('social') || hay.includes('instagram') || hay.includes('marketing')) {
    return 'Social Media Content Creator & Video Editor'
  }
  return 'Short-Form Video Editor & Motion Graphics Designer'
}

function buildDigestHtml(opts: {
  recipientName: string
  segment: string
  jobs: Array<{ title: string; location: string; budget: string; description: string }>
  inquiries: Array<{ name: string; course: string; mode: string; location: string; budget: string; requirement: string }>
}): string {
  const showJobs = opts.segment === 'job_seeker' || opts.segment === 'both'
  const showInquiries = opts.segment === 'trainer' || opts.segment === 'both'
  const greeting = opts.recipientName ? `Hi ${opts.recipientName},` : 'Hi there,'

  const jobsHtml =
    showJobs && opts.jobs.length > 0
      ? `
      <h2 style="color:#10B981;font-size:16px;margin:24px 0 12px;text-transform:uppercase;letter-spacing:0.06em;">
        Latest Verified Job Openings (${opts.jobs.length})
      </h2>
      ${opts.jobs
        .slice(0, 6)
        .map(
          (j) => `
        <div style="background:#0A0E14;border:1px solid #1F2937;border-radius:12px;padding:14px 16px;margin-bottom:10px;">
          <div style="font-size:15px;font-weight:700;color:#FFFFFF;">${j.title}</div>
          <div style="font-size:12px;color:#FACC15;font-weight:700;margin-top:4px;">${j.budget} · ${j.location}</div>
          <div style="font-size:13px;color:#D1D5DB;margin-top:6px;line-height:1.5;">${j.description.slice(0, 180)}${j.description.length > 180 ? '...' : ''}</div>
          <div style="margin-top:10px;">
            <a href="https://celorisdesigns.com/job-center" style="display:inline-block;background:#FACC15;color:#000000;font-weight:800;font-size:12px;padding:7px 14px;border-radius:999px;text-decoration:none;">
              Take Skill Exam &amp; Apply →
            </a>
          </div>
        </div>`
        )
        .join('')}`
      : ''

  const inquiriesHtml =
    showInquiries && opts.inquiries.length > 0
      ? `
      <h2 style="color:#10B981;font-size:16px;margin:24px 0 12px;text-transform:uppercase;letter-spacing:0.06em;">
        New Student Learning Inquiries (${opts.inquiries.length})
      </h2>
      ${opts.inquiries
        .slice(0, 8)
        .map(
          (s) => `
        <div style="background:#0A0E14;border:1px solid #1F2937;border-radius:12px;padding:12px 16px;margin-bottom:8px;">
          <div style="font-size:14px;font-weight:700;color:#FFFFFF;">${s.course} <span style="color:#10B981;font-weight:600;">(${s.mode} · ${s.location})</span></div>
          <div style="font-size:12px;color:#FACC15;font-weight:700;margin-top:2px;">Student: ${s.name}${s.budget ? ` · Budget: ${s.budget}` : ''}</div>
          <div style="font-size:12.5px;color:#D1D5DB;margin-top:4px;">${s.requirement}</div>
        </div>`
        )
        .join('')}
      <div style="margin-top:12px;">
        <a href="https://celorisdesigns.com/teach" style="display:inline-block;background:#10B981;color:#000000;font-weight:800;font-size:12px;padding:8px 16px;border-radius:999px;text-decoration:none;">
          View All Student Inquiries on Celoris →
        </a>
      </div>`
      : ''

  return `
  <div style="background:#05070A;color:#F3F4F6;font-family:Arial,Helvetica,sans-serif;padding:28px 16px;">
    <div style="max-width:600px;margin:0 auto;background:#070B10;border:1px solid #1F2937;border-radius:18px;padding:24px;">
      <div style="font-size:12px;font-weight:800;letter-spacing:0.12em;color:#10B981;text-transform:uppercase;">
        Celoris Daily Opportunities Digest
      </div>
      <h1 style="font-size:20px;color:#FFFFFF;margin:8px 0 6px;">${greeting}</h1>
      <p style="font-size:13.5px;color:#9CA3AF;margin:0 0 16px;line-height:1.5;">
        Here are today's freshly verified freelance roles and active student learning requirements on Celoris.
      </p>
      ${jobsHtml}
      ${inquiriesHtml}
      <hr style="border:none;border-top:1px solid #1F2937;margin:24px 0 14px;" />
      <p style="font-size:11px;color:#6B7280;margin:0;">
        Celoris Designs LLP · <a href="https://celorisdesigns.com/social" style="color:#10B981;">Join Celoris Community</a> · Reply STOP to unsubscribe.
      </p>
    </div>
  </div>`
}

async function sendBrevoEmail(opts: {
  apiKey: string
  senderEmail: string
  senderName: string
  toEmail: string
  toName: string
  subject: string
  htmlContent: string
}) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': opts.apiKey,
    },
    body: JSON.stringify({
      sender: { name: opts.senderName, email: opts.senderEmail },
      to: [{ email: opts.toEmail, name: opts.toName || opts.toEmail }],
      subject: opts.subject,
      htmlContent: opts.htmlContent,
    }),
  })
  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`Brevo ${res.status}: ${errText.slice(0, 180)}`)
  }
  return res.json()
}

export async function GET(req: NextRequest) {
  // Verify Vercel Cron secret or explicit query secret
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const authHeader = req.headers.get('authorization') || ''
    const querySecret = req.nextUrl.searchParams.get('secret') || ''
    if (authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const dryRun = req.nextUrl.searchParams.get('dryRun') === '1'
  const skipEmail = req.nextUrl.searchParams.get('skipEmail') === '1'
  const sheetId = (process.env.GOOGLE_OPS_SHEET_ID || DEFAULT_SHEET_ID).trim()

  try {
    // 1. Download workbook from Google Sheets (requires "Anyone with the link -> Viewer")
    const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=xlsx`
    const sheetRes = await fetch(exportUrl, { redirect: 'follow', cache: 'no-store' })
    const contentType = sheetRes.headers.get('content-type') || ''
    if (!sheetRes.ok || contentType.includes('text/html')) {
      return NextResponse.json(
        {
          error:
            'Could not read Google Sheet. Ensure sharing is set to "Anyone with the link -> Viewer" on sheet ' +
            sheetId,
        },
        { status: 400 }
      )
    }

    const buf = Buffer.from(await sheetRes.arrayBuffer())
    const wb = XLSX.read(buf, { type: 'buffer' })

    const rawJobs = wb.Sheets['Jobs']
      ? XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets['Jobs'], { defval: '' })
      : []
    const rawInquiries = wb.Sheets['Student_Inquiries']
      ? XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets['Student_Inquiries'], { defval: '' })
      : []
    const rawContacts = wb.Sheets['Email_Contacts']
      ? XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets['Email_Contacts'], { defval: '' })
      : []

    // 2. Clean & filter rows (skip blank placeholder rows & =AI formulas)
    const jobsToSync = rawJobs
      .map((r) => {
        const title = cleanText(r.title)
        const description = cleanText(r.description)
        const status = cleanText(r.status).toLowerCase()
        const skills = parseSkills(r.skills)
        const budget = cleanText(r.budget) || 'Project-Based'
        const location = normalizeCity(r.location) || 'Remote'
        const workMode = cleanText(r.work_mode) || 'Remote'
        return {
          sheetId: cleanText(r.id),
          title,
          company: cleanText(r.company) || 'Celoris Verified Client',
          location,
          budget,
          work_mode: workMode,
          tier: cleanText(r.tier).toLowerCase() === 'public' ? 'public' : 'certified',
          skills,
          description,
          status,
        }
      })
      .filter((j) => j.title.length >= 3 && j.description.length >= 10 && (!j.status || j.status === 'ready'))

    const inquiriesToSync = rawInquiries
      .map((r) => ({
        sheetId: cleanText(r.id),
        name: cleanText(r.student_name),
        course: cleanText(r.subject),
        level: cleanText(r.level),
        mode: cleanText(r.mode) || 'Online',
        location: normalizeCity(r.location) || 'Remote',
        budget: cleanText(r.budget),
        requirement: cleanText(r.requirement),
        status: cleanText(r.status).toLowerCase(),
      }))
      .filter((s) => s.name.length >= 2 && s.course.length >= 2 && (!s.status || s.status === 'ready'))

    const contacts = rawContacts
      .map((r) => ({
        email: cleanEmail(r.email),
        name: cleanText(r.name),
        segment: cleanText(r.segment).toLowerCase() || 'both',
        active: cleanText(r.active).toLowerCase() !== 'no',
      }))
      .filter((c) => c.active && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))
      .slice(0, BREVO_DAILY_CAP)

    const admin: any = createSupabaseClientForServer()
    let jobsInserted = 0
    let inquiriesInserted = 0

    if (!dryRun) {
      // Upsert Jobs (deduplicate by lower(title))
      const { data: existingJobs } = await admin.from('certified_jobs').select('title')
      const existingJobTitles = new Set((existingJobs || []).map((j: any) => cleanText(j.title).toLowerCase()))

      for (const j of jobsToSync) {
        if (existingJobTitles.has(j.title.toLowerCase())) continue
        const { error } = await admin.from('certified_jobs').insert({
          title: j.title,
          company: `${j.company} (${j.location})`,
          logo: '💼',
          location: `${j.location} / ${j.work_mode}`,
          salary_range: j.budget,
          min_salary_num: parseMinSalary(j.budget),
          industry: 'Content & Creative Media',
          min_level_required: 1,
          required_badges: [inferBadge(j.title, j.skills)],
          required_skills: j.skills.length > 0 ? j.skills : ['Creative Execution'],
          work_mode: j.work_mode,
          description: j.description,
          responsibilities: [j.description],
          benefits: [`Budget: ${j.budget}`, `Location: ${j.location} (${j.work_mode})`],
          applicants_count: 0,
          featured: true,
          hiring_manager_verified: true,
          status: 'active',
          source: 'sheet_sync',
        })
        if (!error) {
          existingJobTitles.add(j.title.toLowerCase())
          jobsInserted += 1
        }
      }

      // Upsert Student Inquiries into public.leads (deduplicate by name + course + location)
      const { data: existingLeads } = await admin
        .from('leads')
        .select('name, course, location')
        .eq('source', 'website_learn_page')
      const existingLeadKeys = new Set(
        (existingLeads || []).map(
          (l: any) => `${cleanText(l.name).toLowerCase()}|${cleanText(l.course).toLowerCase()}|${cleanText(l.location).toLowerCase()}`
        )
      )

      for (const s of inquiriesToSync) {
        const key = `${s.name.toLowerCase()}|${s.course.toLowerCase()}|${s.location.toLowerCase()}`
        if (existingLeadKeys.has(key)) continue
        const { error } = await admin.from('leads').insert({
          status: 'open',
          source: 'website_learn_page',
          name: s.name,
          course: s.course,
          mode: s.mode,
          location: s.location,
          budget: s.budget || null,
          requirement: s.level ? `${s.level} — ${s.requirement}` : s.requirement,
        })
        if (!error) {
          existingLeadKeys.add(key)
          inquiriesInserted += 1
        }
      }
    }

    // 3. Send Daily Brevo Email Digest (up to 300/day)
    const brevoApiKey = process.env.BREVO_API_KEY?.trim()
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'support@celorisdesigns.com'
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Celoris Opportunities'
    let emailsSent = 0
    const emailErrors: string[] = []

    if (!dryRun && !skipEmail && brevoApiKey && (jobsToSync.length > 0 || inquiriesToSync.length > 0)) {
      const todayLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      for (const c of contacts) {
        try {
          const htmlContent = buildDigestHtml({
            recipientName: c.name,
            segment: c.segment,
            jobs: jobsToSync,
            inquiries: inquiriesToSync,
          })
          await sendBrevoEmail({
            apiKey: brevoApiKey,
            senderEmail,
            senderName,
            toEmail: c.email,
            toName: c.name,
            subject: `Celoris Daily (${todayLabel}): ${jobsToSync.length} Open Roles & ${inquiriesToSync.length} Student Inquiries`,
            htmlContent,
          })
          emailsSent += 1
        } catch (err: any) {
          emailErrors.push(`${c.email}: ${err?.message || 'failed'}`)
        }
      }
    }

    return NextResponse.json({
      ok: true,
      dryRun,
      sheetId,
      parsed: {
        jobs: jobsToSync.length,
        inquiries: inquiriesToSync.length,
        contacts: contacts.length,
      },
      synced: {
        jobsInserted,
        inquiriesInserted,
      },
      brevo: {
        configured: Boolean(brevoApiKey),
        emailsSent,
        errors: emailErrors.slice(0, 5),
      },
    })
  } catch (err: any) {
    console.error('[cron/daily-sheet-sync]', err)
    return NextResponse.json(
      { error: err?.message || 'Daily sheet sync failed.' },
      { status: 500 }
    )
  }
}
