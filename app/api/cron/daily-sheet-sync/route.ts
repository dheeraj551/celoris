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

function cleanPersonName(val: unknown): string {
  const s = cleanText(val).replace(/\s+/g, ' ')
  if (!s) return ''
  // Fix accidental doubled paste like "K SaiprakashK Saiprakash"
  if (s.length % 2 === 0) {
    const half = s.slice(0, s.length / 2)
    if (half.toLowerCase() === s.slice(s.length / 2).toLowerCase()) {
      return half.trim()
    }
  }
  return s
}

function polishCopy(val: unknown): string {
  return cleanText(val)
    .replace(/\bphototshop\b/gi, 'Photoshop')
    .replace(/\bcrasting\b/gi, 'creating')
    .replace(/\bworflows\b/gi, 'workflows')
    .replace(/\bsocail\b/gi, 'Social')
    .replace(/\bcontnet\b/gi, 'content')
    .replace(/\bbanglore\b/gi, 'Bengaluru')
    .replace(/\bcamipagijs\b/gi, 'campaigns')
    .replace(/\bthe advance excel\b/gi, 'advanced Excel')
    .replace(/\bto advance\b/gi, 'to advanced')
    .replace(/\s+/g, ' ')
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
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
  issueDate: string
  jobs: Array<{ title: string; location: string; budget: string; description: string }>
  inquiries: Array<{ name: string; course: string; mode: string; location: string; budget: string; requirement: string }>
}): string {
  const showJobs = opts.segment === 'job_seeker' || opts.segment === 'both'
  const showInquiries = opts.segment === 'trainer' || opts.segment === 'both'
  const firstName = cleanPersonName(opts.recipientName).split(' ')[0]
  const greeting = firstName ? `Hey ${escapeHtml(firstName)},` : 'Hey Creator,'

  // Newest entries first so subscribers always see the freshest roles & inquiries at the top
  const latestJobs = [...opts.jobs].reverse().slice(0, 6)
  const latestInquiries = [...opts.inquiries].reverse().slice(0, 8)

  const jobsHtml =
    showJobs && latestJobs.length > 0
      ? `
      <tr>
        <td style="padding:24px 24px 8px;">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:#FACC15;text-transform:uppercase;">
            01 · Verified Job Center
          </div>
          <h2 style="font-size:18px;font-weight:800;color:#FFFFFF;margin:6px 0 4px;">
            Freshly Verified Roles (${opts.jobs.length} Active)
          </h2>
          <p style="font-size:13px;color:#9CA3AF;margin:0 0 14px;line-height:1.5;">
            Pass the quick role-specific skill exam on Celoris to unlock your direct interview code.
          </p>
          ${latestJobs
            .map(
              (j) => `
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0B111A;border:1px solid #1E293B;border-radius:14px;margin-bottom:12px;">
            <tr>
              <td style="padding:16px 18px;">
                <div style="font-size:15px;font-weight:800;color:#FFFFFF;line-height:1.35;">${escapeHtml(polishCopy(j.title))}</div>
                <div style="margin-top:6px;">
                  <span style="display:inline-block;background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.3);color:#FACC15;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;margin-right:6px;">
                    ${escapeHtml(j.budget)}
                  </span>
                  <span style="display:inline-block;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);color:#34D399;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;">
                    ${escapeHtml(j.location)} · Remote
                  </span>
                </div>
                <div style="font-size:13px;color:#CBD5E1;margin-top:10px;line-height:1.55;">
                  ${escapeHtml(polishCopy(j.description).slice(0, 175))}${j.description.length > 175 ? '...' : ''}
                </div>
                <div style="margin-top:12px;">
                  <a href="https://celorisdesigns.com/job-center" style="display:inline-block;background:#FACC15;color:#05070A;font-weight:800;font-size:12px;padding:8px 15px;border-radius:999px;text-decoration:none;">
                    Take Skill Exam &amp; Apply →
                  </a>
                </div>
              </td>
            </tr>
          </table>`
            )
            .join('')}
        </td>
      </tr>`
      : ''

  const inquiriesHtml =
    showInquiries && latestInquiries.length > 0
      ? `
      <tr>
        <td style="padding:16px 24px 8px;">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:#10B981;text-transform:uppercase;">
            02 · Learn &amp; Teach Desk
          </div>
          <h2 style="font-size:18px;font-weight:800;color:#FFFFFF;margin:6px 0 4px;">
            New Student Learning Inquiries (${opts.inquiries.length} Open)
          </h2>
          <p style="font-size:13px;color:#9CA3AF;margin:0 0 14px;line-height:1.5;">
            Teach what you know 1-on-1 online or offline — students are actively looking for mentors right now.
          </p>
          ${latestInquiries
            .map(
              (s) => `
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0B111A;border:1px solid #1E293B;border-radius:12px;margin-bottom:9px;">
            <tr>
              <td style="padding:13px 16px;">
                <div style="font-size:14px;font-weight:700;color:#FFFFFF;">
                  ${escapeHtml(polishCopy(s.course))}
                  <span style="color:#34D399;font-size:12px;font-weight:600;"> · ${escapeHtml(s.mode)} (${escapeHtml(s.location)})</span>
                </div>
                <div style="font-size:12px;color:#FACC15;font-weight:700;margin-top:4px;">
                  Student: ${escapeHtml(cleanPersonName(s.name))}${s.budget ? ` · Budget: ${escapeHtml(s.budget)}` : ''}
                </div>
                <div style="font-size:12.5px;color:#CBD5E1;margin-top:5px;line-height:1.5;">
                  ${escapeHtml(polishCopy(s.requirement))}
                </div>
              </td>
            </tr>
          </table>`
            )
            .join('')}
          <div style="margin-top:14px;">
            <a href="https://celorisdesigns.com/teach" style="display:inline-block;background:#10B981;color:#05070A;font-weight:800;font-size:12.5px;padding:9px 18px;border-radius:999px;text-decoration:none;">
              View All ${opts.inquiries.length} Student Inquiries →
            </a>
          </div>
        </td>
      </tr>`
      : ''

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Celoris Daily Creator &amp; Opportunity Brief</title>
  </head>
  <body style="margin:0;padding:0;background:#05070A;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#F3F4F6;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#05070A;padding:24px 12px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;background:#070B10;border:1px solid #1E293B;border-radius:20px;overflow:hidden;">
            <!-- Masthead -->
            <tr>
              <td style="background:#0A1118;border-bottom:1px solid #1E293B;padding:22px 24px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" valign="middle">
                      <div style="font-size:18px;font-weight:900;letter-spacing:-0.02em;color:#FFFFFF;">
                        <span style="color:#10B981;">●</span> celoris
                        <span style="font-size:10px;font-weight:700;letter-spacing:0.14em;color:#9CA3AF;text-transform:uppercase;display:block;margin-top:2px;">
                          DESIGNS LLP · NEWSLETTER
                        </span>
                      </div>
                    </td>
                    <td align="right" valign="middle">
                      <span style="display:inline-block;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);color:#34D399;font-size:11px;font-weight:700;padding:5px 11px;border-radius:999px;">
                        ${escapeHtml(opts.issueDate)}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Hero Intro -->
            <tr>
              <td style="padding:26px 24px 16px;">
                <div style="font-size:11px;font-weight:800;letter-spacing:0.16em;color:#10B981;text-transform:uppercase;">
                  Daily Creator &amp; Opportunity Brief
                </div>
                <h1 style="font-size:24px;font-weight:900;color:#FFFFFF;margin:8px 0 10px;line-height:1.25;">
                  ${greeting}
                </h1>
                <p style="font-size:14px;color:#CBD5E1;margin:0;line-height:1.6;">
                  Here is your curated daily drop from the Celoris ecosystem — newly verified freelance &amp; remote roles, live student mentoring leads, and what's trending inside our creator community.
                </p>
              </td>
            </tr>

            <!-- Quick Stats Bar -->
            <tr>
              <td style="padding:6px 24px 4px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0B111A;border:1px solid #1E293B;border-radius:14px;">
                  <tr>
                    <td width="33%" align="center" style="padding:14px 8px;border-right:1px solid #1E293B;">
                      <div style="font-size:20px;font-weight:900;color:#FACC15;">${opts.jobs.length}</div>
                      <div style="font-size:10.5px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.08em;margin-top:2px;">Open Roles</div>
                    </td>
                    <td width="33%" align="center" style="padding:14px 8px;border-right:1px solid #1E293B;">
                      <div style="font-size:20px;font-weight:900;color:#10B981;">${opts.inquiries.length}</div>
                      <div style="font-size:10.5px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.08em;margin-top:2px;">Student Leads</div>
                    </td>
                    <td width="34%" align="center" style="padding:14px 8px;">
                      <div style="font-size:20px;font-weight:900;color:#FFFFFF;">5,000 Cr</div>
                      <div style="font-size:10.5px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.08em;margin-top:2px;">Sunday Contest</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            ${jobsHtml}
            ${inquiriesHtml}

            <!-- Section 03: Community & Creator Spotlight -->
            <tr>
              <td style="padding:20px 24px 24px;">
                <div style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:#FACC15;text-transform:uppercase;">
                  03 · Inside Celoris Community
                </div>
                <h2 style="font-size:17px;font-weight:800;color:#FFFFFF;margin:6px 0 12px;">
                  Learn, Create &amp; Win This Week
                </h2>
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0B111A;border:1px solid #1E293B;border-radius:14px;margin-bottom:10px;">
                  <tr>
                    <td style="padding:15px 18px;">
                      <div style="font-size:11px;font-weight:800;color:#FACC15;text-transform:uppercase;letter-spacing:0.08em;">🏆 Sunday Creative Reel Contest</div>
                      <div style="font-size:14.5px;font-weight:800;color:#FFFFFF;margin-top:4px;">Compete for 5,000 Celoris Credits Every Sunday</div>
                      <div style="font-size:12.5px;color:#9CA3AF;margin-top:4px;line-height:1.5;">Submit your best AI or edited short reel — top 3 creators win 3,000 / 1,250 / 750 in-app credits.</div>
                      <div style="margin-top:10px;">
                        <a href="https://celorisdesigns.com/community/contests" style="color:#FACC15;font-size:12.5px;font-weight:800;text-decoration:none;">Reserve Your Contest Seat →</a>
                      </div>
                    </td>
                  </tr>
                </table>
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0B111A;border:1px solid #1E293B;border-radius:14px;">
                  <tr>
                    <td style="padding:15px 18px;">
                      <div style="font-size:11px;font-weight:800;color:#10B981;text-transform:uppercase;letter-spacing:0.08em;">⚡ Celoris Prompt Box</div>
                      <div style="font-size:14.5px;font-weight:800;color:#FFFFFF;margin-top:4px;">Free Copy-Paste AI Video &amp; 8K Prompts</div>
                      <div style="font-size:12.5px;color:#9CA3AF;margin-top:4px;line-height:1.5;">Tested on Kling, Seedance &amp; Veo — grab viral-ready prompts and build your portfolio faster.</div>
                      <div style="margin-top:10px;">
                        <a href="https://celorisdesigns.com/prompt-box" style="color:#34D399;font-size:12.5px;font-weight:800;text-decoration:none;">Open Prompt Box →</a>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background:#05080D;border-top:1px solid #1E293B;padding:20px 24px;text-align:center;">
                <div style="margin-bottom:10px;">
                  <a href="https://celorisdesigns.com/job-center" style="color:#CBD5E1;font-size:12px;font-weight:600;text-decoration:none;margin:0 8px;">Job Center</a>
                  <span style="color:#374151;">·</span>
                  <a href="https://celorisdesigns.com/teach" style="color:#CBD5E1;font-size:12px;font-weight:600;text-decoration:none;margin:0 8px;">Teach &amp; Earn</a>
                  <span style="color:#374151;">·</span>
                  <a href="https://celorisdesigns.com/prompt-box" style="color:#CBD5E1;font-size:12px;font-weight:600;text-decoration:none;margin:0 8px;">Prompt Box</a>
                  <span style="color:#374151;">·</span>
                  <a href="https://celorisdesigns.com/social" style="color:#10B981;font-size:12px;font-weight:700;text-decoration:none;margin:0 8px;">Celoris Social</a>
                </div>
                <p style="font-size:11px;color:#6B7280;margin:0 0 6px;line-height:1.5;">
                  You're receiving the Celoris Daily Brief because you signed up for Celoris Creator &amp; Job Updates.
                </p>
                <p style="font-size:11px;color:#4B5563;margin:0;">
                  Celoris Designs LLP · Cyber City, Gurgaon, Haryana · Reply <strong>STOP</strong> anytime to unsubscribe.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`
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
  const testEmail = cleanEmail(req.nextUrl.searchParams.get('testEmail') || '')
  const testName = cleanPersonName(req.nextUrl.searchParams.get('testName') || 'Dheeraj')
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

    if (!dryRun && !testEmail) {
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

    // 3. Send Daily Brevo Newsletter (up to 300/day, or single preview when ?testEmail= is provided)
    const brevoApiKey = process.env.BREVO_API_KEY?.trim()
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'support@celorisdesigns.com'
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Celoris Daily Brief'
    let emailsSent = 0
    const emailErrors: string[] = []

    const recipients = testEmail
      ? [{ email: testEmail, name: testName, segment: 'both', active: true }]
      : contacts

    if (!dryRun && !skipEmail && brevoApiKey && (jobsToSync.length > 0 || inquiriesToSync.length > 0)) {
      const todayLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      const issueDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      for (const c of recipients) {
        try {
          const htmlContent = buildDigestHtml({
            recipientName: c.name,
            segment: c.segment,
            issueDate,
            jobs: jobsToSync,
            inquiries: inquiriesToSync,
          })
          await sendBrevoEmail({
            apiKey: brevoApiKey,
            senderEmail,
            senderName,
            toEmail: c.email,
            toName: cleanPersonName(c.name) || c.email,
            subject: `${testEmail ? '[TEST] ' : ''}Celoris Daily Brief (${todayLabel}): ${jobsToSync.length} Verified Roles & ${inquiriesToSync.length} Student Leads`,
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
