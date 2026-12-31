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
    .replace(/\bvide coding\b/gi, 'Vibe Coding')
    .replace(/\bpython training\b/gi, 'Python Training')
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

function titleWords(str: string): Set<string> {
  const stop = new Set(['and', 'for', 'the', 'with', 'from', 'needed', 'need', 'video', 'social', 'media', 'content'])
  return new Set(
    polishCopy(str)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stop.has(w))
  )
}

function isLikelySameJob(
  incoming: { title: string; location: string; minSalary: number },
  existing: { title: string; location: string; min_salary_num?: number | null }
): boolean {
  const a = polishCopy(incoming.title).toLowerCase()
  const b = polishCopy(existing.title).toLowerCase()
  if (a === b || a.includes(b) || b.includes(a)) return true

  const sameCity =
    incoming.location.toLowerCase().split('/')[0].trim() ===
    cleanText(existing.location).toLowerCase().split('/')[0].trim()
  const sameBudget =
    incoming.minSalary > 0 && Number(existing.min_salary_num || 0) === incoming.minSalary

  if (sameCity && sameBudget) {
    const wa = titleWords(a)
    const wb = titleWords(b)
    let shared = 0
    for (const w of Array.from(wa)) {
      if (wb.has(w)) shared += 1
    }
    if (shared >= 1) return true
  }
  return false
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
  if (hay.includes('canva') || hay.includes('graphic') || hay.includes('illustrator') || hay.includes('photoshop') || hay.includes('branding') || hay.includes('thumbnail')) {
    return 'Graphic Designer (Branding & Marketing Materials)'
  }
  if (hay.includes('content') || hay.includes('social') || hay.includes('marketing') || hay.includes('youtube')) {
    return 'Social Media Content Creator & Video Editor'
  }
  return 'Short-Form Video Editor (Instagram Reels)'
}

function buildDigestHtml(opts: {
  recipientEmail?: string
  recipientName: string
  segment: string
  issueDate: string
  jobs: Array<{ title: string; location: string; budget: string; description: string }>
  inquiries: Array<{
    name: string
    course: string
    mode: string
    location: string
    budget: string
    requirement: string
    applicantsCount?: number
  }>
}): string {
  const showJobs = opts.segment === 'job_seeker' || opts.segment === 'both'
  const showInquiries = opts.segment === 'trainer' || opts.segment === 'both'
  const firstName = cleanPersonName(opts.recipientName).split(' ')[0]
  const greeting = firstName ? `Hi ${escapeHtml(firstName)},` : 'Hi there,'

  // Newest entries first so subscribers always see the freshest roles & live open inquiries at the top
  const latestJobs = [...opts.jobs].reverse().slice(0, 6)
  const latestInquiries = opts.inquiries.slice(0, 6)

  // Pick the highest-budget role among the newest 6 as the Spotlight Gig
  let spotlightIdx = 0
  let maxBudget = -1
  latestJobs.forEach((j, idx) => {
    const val = parseMinSalary(j.budget)
    if (val > maxBudget) {
      maxBudget = val
      spotlightIdx = idx
    }
  })
  const spotlightJob = latestJobs[spotlightIdx]
  const otherJobs = latestJobs.filter((_, idx) => idx !== spotlightIdx)

  const jobsHtml =
    showJobs && latestJobs.length > 0
      ? `
      <!-- Section: Spotlight Gig + Editorial Role Ledger -->
      <tr>
        <td style="padding:28px 28px 8px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:2px solid #0D1117;padding-bottom:8px;margin-bottom:18px;">
            <tr>
              <td align="left" style="font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:700;color:#0D1117;letter-spacing:-0.01em;">
                Open Roles Worth Your Time
              </td>
              <td align="right" valign="bottom" style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#059669;">
                ${opts.jobs.length} Verified Live
              </td>
            </tr>
          </table>

          ${
            spotlightJob
              ? `
          <!-- Featured Dark Studio Spotlight Card -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0B0F14;border-radius:12px;margin-bottom:20px;">
            <tr>
              <td style="padding:22px 24px;">
                <div style="font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#FACC15;">
                  ★ Featured Brief of the Day
                </div>
                <div style="font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:700;color:#FFFFFF;line-height:1.25;margin-top:8px;">
                  ${escapeHtml(polishCopy(spotlightJob.title))}
                </div>
                <div style="font-size:13px;color:#34D399;font-weight:700;margin-top:6px;">
                  ${escapeHtml(spotlightJob.budget)} &nbsp;·&nbsp; ${escapeHtml(spotlightJob.location)} (Remote)
                </div>
                <p style="font-size:13.5px;color:#D1D5DB;line-height:1.6;margin:12px 0 18px;">
                  ${escapeHtml(polishCopy(spotlightJob.description).slice(0, 210))}${spotlightJob.description.length > 210 ? '...' : ''}
                </p>
                <a href="https://celorisdesigns.com/job-center" style="display:inline-block;background:#FACC15;color:#0B0F14;font-size:12.5px;font-weight:800;padding:10px 20px;border-radius:6px;text-decoration:none;letter-spacing:0.02em;">
                  Take Skill Exam &amp; Unlock Interview →
                </a>
              </td>
            </tr>
          </table>`
              : ''
          }

          <!-- Clean Editorial Ledger for Remaining Roles -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            ${otherJobs
              .map(
                (j, i) => `
            <tr>
              <td style="padding:14px 0;${i < otherJobs.length - 1 ? 'border-bottom:1px solid #E5E1D8;' : ''}">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" valign="top" style="padding-right:12px;">
                      <div style="font-size:15px;font-weight:700;color:#0D1117;line-height:1.35;">
                        ${escapeHtml(polishCopy(j.title))}
                      </div>
                      <div style="font-size:12px;color:#6B7280;margin-top:3px;">
                        ${escapeHtml(j.location)} · Remote &nbsp;—&nbsp; ${escapeHtml(polishCopy(j.description).slice(0, 105))}${j.description.length > 105 ? '...' : ''}
                      </div>
                    </td>
                    <td align="right" valign="top" width="145" style="white-space:nowrap;">
                      <div style="font-size:12.5px;font-weight:800;color:#0D1117;">${escapeHtml(j.budget)}</div>
                      <div style="margin-top:5px;">
                        <a href="https://celorisdesigns.com/job-center" style="font-size:12px;font-weight:700;color:#059669;text-decoration:none;">
                          Apply →
                        </a>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`
              )
              .join('')}
          </table>

          <div style="margin-top:14px;text-align:right;">
            <a href="https://celorisdesigns.com/job-center" style="font-size:12.5px;font-weight:700;color:#0D1117;text-decoration:underline;">
              Browse all ${opts.jobs.length} verified roles on Celoris Job Center →
            </a>
          </div>
        </td>
      </tr>`
      : ''

  const inquiriesHtml =
    showInquiries && latestInquiries.length > 0
      ? `
      <!-- Section: Student Mentoring Classifieds -->
      <tr>
        <td style="padding:26px 28px 12px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:2px solid #0D1117;padding-bottom:8px;margin-bottom:16px;">
            <tr>
              <td align="left" style="font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:700;color:#0D1117;letter-spacing:-0.01em;">
                Students Looking for Mentors
              </td>
              <td align="right" valign="bottom" style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#059669;">
                ${opts.inquiries.length} Active Leads
              </td>
            </tr>
          </table>

          <p style="font-size:13.5px;color:#4B5563;line-height:1.55;margin:0 0 16px;">
            Good at Photoshop, Excel, Python, or Digital Marketing? Real learners below are ready to start 1-on-1 classes this week.
          </p>

          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F5F0;border:1px solid #E5E1D8;border-radius:10px;">
            ${latestInquiries
              .map(
                (s, i) => `
            <tr>
              <td style="padding:13px 16px;${i < latestInquiries.length - 1 ? 'border-bottom:1px solid #E5E1D8;' : ''}">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" valign="top">
                      <span style="font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#059669;">
                        ${escapeHtml(polishCopy(s.course))}
                      </span>
                      <div style="font-size:13.5px;font-weight:700;color:#0D1117;margin-top:2px;">
                        ${escapeHtml(cleanPersonName(s.name))}
                        <span style="font-weight:400;color:#6B7280;"> · ${escapeHtml(s.mode)}, ${escapeHtml(s.location)}</span>
                      </div>
                      <div style="font-size:12.5px;color:#4B5563;margin-top:3px;line-height:1.45;">
                        “${escapeHtml(polishCopy(s.requirement))}”
                      </div>
                    </td>
                    <td align="right" valign="top" width="132" style="white-space:nowrap;">
                      ${
                        s.budget
                          ? `<div style="display:inline-block;background:#FFFFFF;border:1px solid #D6D1C4;color:#0D1117;font-size:11.5px;font-weight:800;padding:4px 9px;border-radius:6px;">${escapeHtml(s.budget)}</div>`
                          : ''
                      }
                      ${
                        typeof s.applicantsCount === 'number'
                          ? `<div style="margin-top:5px;">
                              <span style="display:inline-block;font-size:10px;font-weight:800;padding:3px 7px;border-radius:99px;${
                                s.applicantsCount >= 2
                                  ? 'background:#FEF3C7;color:#B45309;border:1px solid #FDE68A;'
                                  : 'background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;'
                              }">
                                ${s.applicantsCount}/3 Applied${s.applicantsCount === 2 ? ' · 1 Left' : s.applicantsCount === 0 ? ' · New' : ''}
                              </span>
                            </div>`
                          : ''
                      }
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`
              )
              .join('')}
          </table>

          <div style="margin-top:16px;">
            <a href="https://celorisdesigns.com/teach" style="display:inline-block;background:#0D1117;color:#FFFFFF;font-size:12.5px;font-weight:700;padding:10px 18px;border-radius:6px;text-decoration:none;">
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
    <title>The Celoris Dispatch</title>
  </head>
  <body style="margin:0;padding:0;background:#EFECE6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0D1117;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EFECE6;padding:28px 12px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;background:#FFFFFF;border:1px solid #DFDAD0;border-radius:4px;overflow:hidden;">

            <!-- Top Emerald Accent Bar -->
            <tr>
              <td style="height:4px;background:#059669;font-size:0;line-height:0;">&nbsp;</td>
            </tr>

            <!-- Editorial Masthead with Real Celoris Designs LLP Logo -->
            <tr>
              <td style="padding:24px 28px 18px;border-bottom:1px solid #E5E1D8;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" valign="middle">
                      <a href="https://celorisdesigns.com" style="text-decoration:none;">
                        <img src="https://celorisdesigns.com/celoris-logo-dark.png" alt="Celoris Designs LLP" width="148" style="display:block;border:0;height:auto;max-width:148px;" />
                      </a>
                    </td>
                    <td align="right" valign="middle" style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#6B7280;line-height:1.5;">
                      THE DAILY DISPATCH<br />
                      <span style="color:#0D1117;">${escapeHtml(opts.issueDate)}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            ${
              opts.issueDate.includes('25 Dec')
                ? `<!-- Dec 25 Featured Editorial Cover -->
            <tr>
              <td style="padding:20px 28px 0;">
                <a href="https://celorisdesigns.com/job-center" style="text-decoration:none;display:block;">
                  <img src="https://celorisdesigns.com/api/social/media/dispatch_hero_2026_12_25.jpg" alt="Celoris Daily Dispatch — 5 Remote Creative Roles & Live Student Inquiries" width="564" style="display:block;width:100%;max-width:564px;height:auto;border:0;border-radius:10px;" />
                </a>
              </td>
            </tr>`
                : ''
            }

            <!-- Editorial Intro Note -->
            <tr>
              <td style="padding:28px 28px 8px;">
                <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:700;color:#0D1117;line-height:1.2;margin:0 0 14px;letter-spacing:-0.02em;">
                  Learn a skill, land a brief, or mentor someone today.
                </h1>
                <p style="font-size:14.5px;color:#374151;line-height:1.65;margin:0;">
                  ${greeting} here's what just landed on the Celoris desk — <strong>${opts.jobs.length} verified remote roles</strong> ready for skill-certified creators and <strong>${opts.inquiries.length} new student inquiries</strong> looking for 1-on-1 mentors. No fluff, just real work you can act on today.
                </p>
              </td>
            </tr>

            ${jobsHtml}
            ${inquiriesHtml}

            <!-- Visual Studio Feature: Prompt Box + Sunday Contest -->
            <tr>
              <td style="padding:26px 28px 28px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:2px solid #0D1117;padding-top:18px;">
                  <tr>
                    <td>
                      <div style="font-size:10.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#059669;margin-bottom:8px;">
                        From the Celoris Studio
                      </div>
                      <a href="https://celorisdesigns.com/prompt-box" style="text-decoration:none;display:block;">
                        <img src="https://celorisdesigns.com/prompt-box-og.png" alt="Celoris Prompt Box — Free AI Video & 8K Prompts" width="564" style="display:block;width:100%;height:auto;border-radius:10px;border:1px solid #E5E1D8;" />
                      </a>
                      <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;color:#0D1117;margin-top:14px;line-height:1.3;">
                        Free AI Video Prompts + Win 5,000 Credits This Sunday
                      </div>
                      <p style="font-size:13.5px;color:#4B5563;line-height:1.6;margin:8px 0 14px;">
                        Grab copy-paste Kling, Seedance &amp; Veo prompts inside <strong>Prompt Box</strong> — then enter your best short reel into this week's <strong>Sunday Creative Reel Contest</strong> (top 3 creators split 5,000 Celoris Credits).
                      </p>
                      <a href="https://celorisdesigns.com/community/contests" style="display:inline-block;background:#FACC15;color:#0D1117;font-size:12px;font-weight:800;padding:9px 16px;border-radius:6px;text-decoration:none;margin-right:8px;">
                        Enter Sunday Contest →
                      </a>
                      <a href="https://celorisdesigns.com/prompt-box" style="display:inline-block;border:1px solid #0D1117;color:#0D1117;font-size:12px;font-weight:700;padding:8px 15px;border-radius:6px;text-decoration:none;">
                        Open Prompt Box
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Direct WhatsApp & Telegram Alerts Strip -->
            <tr>
              <td style="padding:0 28px 24px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:10px;">
                  <tr>
                    <td style="padding:16px 18px;">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td align="left" valign="middle" style="padding-right:12px;">
                            <div style="font-size:13.5px;font-weight:800;color:#064E3B;line-height:1.3;">
                              Get Instant Daily Job &amp; Student Alerts on WhatsApp &amp; Telegram
                            </div>
                            <div style="font-size:12px;color:#047857;margin-top:3px;">
                              Follow our official Channels (100% private, zero spam) or chat with Support: <strong>+91 90847 18101</strong>
                            </div>
                            <div style="margin-top:10px;">
                              <a href="https://whatsapp.com/channel/0029Vb6AQiOBA1ew8sbuot2z" style="display:inline-block;background:#059669;color:#FFFFFF;font-size:11.5px;font-weight:800;padding:8px 13px;border-radius:6px;text-decoration:none;margin-right:6px;margin-bottom:4px;">
                                WhatsApp Channel →
                              </a>
                              <a href="https://t.me/celorisupdates" style="display:inline-block;background:#0B0F14;color:#FFFFFF;font-size:11.5px;font-weight:800;padding:8px 13px;border-radius:6px;text-decoration:none;margin-right:6px;margin-bottom:4px;">
                                Telegram Channel →
                              </a>
                              <a href="https://wa.me/919084718101?text=Hi%20Celoris!%20I%20saw%20today's%20Celoris%20Dispatch%20and%20had%20a%20quick%20question." style="display:inline-block;font-size:11.5px;font-weight:700;color:#047857;text-decoration:underline;padding:6px 4px;">
                                Message Support
                              </a>
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Dark Studio Sign-Off Footer with White Celoris Logo -->
            <tr>
              <td style="background:#0B0F14;padding:24px 28px;text-align:center;">
                <a href="https://celorisdesigns.com" style="text-decoration:none;display:inline-block;margin-bottom:14px;">
                  <img src="https://celorisdesigns.com/celoris-logo.png" alt="Celoris Designs LLP" width="124" style="display:block;border:0;height:auto;margin:0 auto;" />
                </a>
                <div style="margin-bottom:12px;">
                  <a href="https://celorisdesigns.com/job-center" style="color:#E5E7EB;font-size:12px;font-weight:600;text-decoration:none;margin:0 8px;">Job Center</a>
                  <span style="color:#374151;">·</span>
                  <a href="https://celorisdesigns.com/teach" style="color:#E5E7EB;font-size:12px;font-weight:600;text-decoration:none;margin:0 8px;">Teach</a>
                  <span style="color:#374151;">·</span>
                  <a href="https://celorisdesigns.com/prompt-box" style="color:#E5E7EB;font-size:12px;font-weight:600;text-decoration:none;margin:0 8px;">Prompt Box</a>
                  <span style="color:#374151;">·</span>
                  <a href="https://celorisdesigns.com/social" style="color:#34D399;font-size:12px;font-weight:700;text-decoration:none;margin:0 8px;">Celoris Social</a>
                </div>
                <p style="font-size:11px;color:#9CA3AF;margin:0 0 4px;line-height:1.5;">
                  Celoris Designs LLP · Infinity Tower, Cyber City, Gurgaon, Haryana
                </p>
                <p style="font-size:11px;color:#6B7280;margin:0;">
                  You received this dispatch from Celoris. ${
                    opts.recipientEmail
                      ? `<a href="https://celorisdesigns.com/api/newsletter/unsubscribe?email=${encodeURIComponent(opts.recipientEmail)}" style="color:#9CA3AF;text-decoration:underline;">Unsubscribe in 1 click</a> or reply <strong>STOP</strong> anytime.`
                      : 'Reply <strong>STOP</strong> anytime to unsubscribe.'
                  }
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

    // 2. Clean & filter rows (polish typos BEFORE DB sync so cron never inserts duplicates)
    const jobsToSync = rawJobs
      .map((r) => {
        const title = polishCopy(r.title)
        const description = polishCopy(r.description)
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
        name: cleanPersonName(r.student_name),
        course: polishCopy(r.subject),
        level: cleanText(r.level),
        mode: cleanText(r.mode) || 'Online',
        location: normalizeCity(r.location) || 'Remote',
        budget: cleanText(r.budget),
        requirement: polishCopy(r.requirement),
        status: cleanText(r.status).toLowerCase(),
      }))
      .filter((s) => s.name.length >= 2 && s.course.length >= 2 && (!s.status || s.status === 'ready'))

    const sheetContacts = rawContacts
      .map((r) => ({
        email: cleanEmail(r.email),
        name: cleanPersonName(r.name),
        segment: cleanText(r.segment).toLowerCase() || 'both',
        active: cleanText(r.active).toLowerCase() !== 'no',
      }))
      .filter((c) => c.active && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))

    const admin: any = createSupabaseClientForServer()

    // Load global unsubscribe suppression list so unsubscribed users NEVER get re-emailed
    // (even if they still exist in Google Sheets, profiles, or past applications)
    const unsubscribedSet = new Set<string>()
    try {
      const { data: unsubRows } = await admin
        .from('newsletter_subscribers')
        .select('email')
        .or('is_active.eq.false,unsubscribed_at.not.is.null')
        .limit(2000)
      for (const r of unsubRows || []) {
        const e = cleanEmail(r.email)
        if (e) unsubscribedSet.add(e)
      }
    } catch (unsubErr) {
      console.error('[daily-sheet-sync] unsubscribe lookup failed:', unsubErr)
    }

    // Auto-feed unique emails from registered trainers, lead applicants & platform profiles (capped at 300/day)
    const contactMap = new Map<string, { email: string; name: string; segment: string; active: boolean }>()
    for (const c of sheetContacts) {
      if (unsubscribedSet.has(c.email)) continue
      if (!contactMap.has(c.email)) contactMap.set(c.email, c)
    }
    const sheetContactCount = contactMap.size

    try {
      const [leadAppsRes, trainerAppsRes, profilesRes, newsletterSubsRes] = await Promise.all([
        admin.from('lead_applications').select('trainer_email, trainer_name').limit(300),
        admin.from('trainer_applications').select('email, full_name').limit(300),
        admin.from('profiles').select('email, full_name, name').not('email', 'is', null).limit(300),
        admin.from('newsletter_subscribers').select('email, first_name, audience_segment').eq('is_active', true).limit(300),
      ])

      const addPlatformContact = (rawEmail: unknown, rawName: unknown, segment: string) => {
        const email = cleanEmail(rawEmail)
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return
        if (unsubscribedSet.has(email)) return
        if (contactMap.has(email) || contactMap.size >= BREVO_DAILY_CAP) return
        contactMap.set(email, {
          email,
          name: cleanPersonName(rawName) || '',
          segment,
          active: true,
        })
      }

      for (const r of newsletterSubsRes.data || []) addPlatformContact(r.email, r.first_name, r.audience_segment || 'both')
      for (const r of leadAppsRes.data || []) addPlatformContact(r.trainer_email, r.trainer_name, 'both')
      for (const r of trainerAppsRes.data || []) addPlatformContact(r.email, r.full_name, 'both')
      for (const r of profilesRes.data || []) addPlatformContact(r.email, r.full_name || r.name, 'both')
    } catch (autoErr) {
      console.error('[daily-sheet-sync] auto-feed contact lookup failed:', autoErr)
    }

    const contacts = Array.from(contactMap.values()).slice(0, BREVO_DAILY_CAP)
    const autoPlatformContacts = Math.max(0, contacts.length - sheetContactCount)
    let jobsInserted = 0
    let inquiriesInserted = 0

    if (!dryRun && !testEmail) {
      // Upsert Jobs (smart deduplication by normalized title OR same city + salary + shared keywords)
      const { data: existingJobs } = await admin
        .from('certified_jobs')
        .select('title, location, min_salary_num')
      const existingJobList: Array<{ title: string; location: string; min_salary_num?: number | null }> =
        (existingJobs || []).map((j: any) => ({
          title: cleanText(j.title),
          location: cleanText(j.location),
          min_salary_num: j.min_salary_num,
        }))

      for (const j of jobsToSync) {
        const minSal = parseMinSalary(j.budget)
        if (
          existingJobList.some((ex) =>
            isLikelySameJob({ title: j.title, location: j.location, minSalary: minSal }, ex)
          )
        ) {
          continue
        }
        const { error } = await admin.from('certified_jobs').insert({
          title: j.title,
          company: `${j.company} (${j.location})`,
          logo: '💼',
          location: `${j.location} / ${j.work_mode}`,
          salary_range: j.budget,
          min_salary_num: minSal,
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
          existingJobList.push({ title: j.title, location: j.location, min_salary_num: minSal })
          jobsInserted += 1
        }
      }

      // Upsert Student Inquiries into public.leads (deduplicate by normalized name + normalized course + city)
      const normalizeCourseKey = (c: string) =>
        polishCopy(c)
          .toLowerCase()
          .replace(/\b(training|course|classes|class)\b/g, '')
          .replace(/\s+/g, ' ')
          .trim()

      const { data: existingLeads } = await admin
        .from('leads')
        .select('name, course, location')
        .eq('source', 'website_learn_page')
      const existingLeadKeys = new Set(
        (existingLeads || []).map(
          (l: any) =>
            `${cleanPersonName(l.name).toLowerCase()}|${normalizeCourseKey(l.course)}|${normalizeCity(l.location).toLowerCase()}`
        )
      )

      for (const s of inquiriesToSync) {
        // Never insert malformed sheet IDs (e.g., "STU-048") as student names
        if (!s.name || /^stu-\d+$/i.test(s.name.trim())) continue
        const key = `${s.name.toLowerCase()}|${normalizeCourseKey(s.course)}|${s.location.toLowerCase()}`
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

    // 2.5 Fetch live OPEN student inquiries + real 0/3..2/3 applicant counts from Supabase
    // so closed/full leads are never promoted and 2/3 leads show real urgency ("1 Left").
    let liveOpenInquiries: Array<{
      name: string
      course: string
      mode: string
      location: string
      budget: string
      requirement: string
      applicantsCount: number
    }> = []

    try {
      const [{ data: liveLeads }, { data: liveApps }] = await Promise.all([
        admin
          .from('leads')
          .select('id, name, course, mode, location, budget, requirement, status, created_at')
          .eq('source', 'website_learn_page')
          .eq('status', 'open')
          .order('created_at', { ascending: false })
          .limit(60),
        admin.from('lead_applications').select('lead_id'),
      ])

      const appCounts = new Map<string, number>()
      for (const a of liveApps || []) {
        if (a?.lead_id) {
          appCounts.set(a.lead_id, (appCounts.get(a.lead_id) || 0) + 1)
        }
      }

      liveOpenInquiries = (liveLeads || [])
        .map((l: any) => ({
          name: cleanPersonName(l.name),
          course: polishCopy(l.course),
          mode: cleanText(l.mode) || 'Online',
          location: normalizeCity(l.location) || 'Remote',
          budget: cleanText(l.budget),
          requirement: polishCopy(l.requirement),
          applicantsCount: appCounts.get(l.id) || 0,
        }))
        .filter((l: any) => l.name && l.course && l.applicantsCount < 3)
    } catch (liveErr) {
      console.error('[daily-sheet-sync] live open inquiries lookup failed:', liveErr)
    }

    const digestInquiries =
      liveOpenInquiries.length > 0
        ? liveOpenInquiries
        : [...inquiriesToSync].reverse().map((s) => ({ ...s, applicantsCount: 0 }))

    // 3. Send Daily Brevo Newsletter (up to 300/day, or single preview when ?testEmail= is provided)
    const brevoApiKey = process.env.BREVO_API_KEY?.trim()
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'support@celorisdesigns.com'
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Celoris Daily Brief'
    let emailsSent = 0
    const emailErrors: string[] = []

    const recipients = testEmail
      ? [{ email: testEmail, name: testName, segment: 'both', active: true }]
      : contacts

    if (!dryRun && !skipEmail && brevoApiKey && (jobsToSync.length > 0 || digestInquiries.length > 0)) {
      const todayLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      const issueDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      for (const c of recipients) {
        try {
          const htmlContent = buildDigestHtml({
            recipientEmail: c.email,
            recipientName: c.name,
            segment: c.segment,
            issueDate,
            jobs: jobsToSync,
            inquiries: digestInquiries,
          })
          await sendBrevoEmail({
            apiKey: brevoApiKey,
            senderEmail,
            senderName,
            toEmail: c.email,
            toName: cleanPersonName(c.name) || c.email,
            subject: `${testEmail ? '[TEST] ' : ''}Celoris Daily Brief (${todayLabel}): ${jobsToSync.length} Verified Roles & ${digestInquiries.length} Open Student Leads`,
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
        contactsSource: {
          sheet: sheetContactCount,
          autoPlatform: autoPlatformContacts,
          cap: BREVO_DAILY_CAP,
        },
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
