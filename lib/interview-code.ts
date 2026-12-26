import crypto from 'crypto'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://celorisdesigns.com').replace(/\/$/, '')

function escHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Generates a clean, easy-to-share interview reference code like CEL-INT-8492K
 * (4 digits + 1 unambiguous uppercase letter for low collision and easy reading on WhatsApp/calls).
 */
export function generateInterviewCode(): string {
  const digits = String(crypto.randomInt(1000, 10000))
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const suffix = letters[crypto.randomInt(0, letters.length)]
  return `CEL-INT-${digits}${suffix}`
}

export async function sendCandidateInterviewCodeEmail(opts: {
  toEmail: string
  toName: string
  interviewCode: string
  contextTitle: string
  contextSubtitle: string
  score?: number
  verificationHash?: string
  ctaLabel?: string
  ctaHref?: string
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim()
  if (!apiKey || !opts.toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(opts.toEmail)) {
    return
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'support@celorisdesigns.com'
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Celoris Job Center'
  const firstName = (opts.toName || '').trim().split(/\s+/)[0] || 'there'
  const ctaHref = opts.ctaHref || `${SITE}/job-center`
  const ctaLabel = opts.ctaLabel || 'Open Celoris Job Center →'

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
                  <td align="right" style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#FACC15;">
                    PRIORITY INTERVIEW PASS
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 10px;font-size:15px;color:#374151;">Hi ${escHtml(firstName)},</p>
              <h1 style="margin:0 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;color:#0D1117;">
                ${escHtml(opts.contextTitle)}
              </h1>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#4B5563;">
                ${escHtml(opts.contextSubtitle)}
              </p>

              <!-- Interview Code Box -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0B0F14;border-radius:12px;margin:0 0 20px;">
                <tr>
                  <td align="center" style="padding:22px 20px;">
                    <div style="font-size:10px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#34D399;margin-bottom:8px;">
                      YOUR INSTANT INTERVIEW CODE
                    </div>
                    <div style="font-family:'Courier New',Courier,monospace;font-size:30px;font-weight:800;letter-spacing:0.12em;color:#FACC15;">
                      ${escHtml(opts.interviewCode)}
                    </div>
                    ${
                      typeof opts.score === 'number'
                        ? `<div style="margin-top:8px;font-size:12px;color:#D1D5DB;">Verified Score: <strong style="color:#FFFFFF;">${opts.score}%</strong>${opts.verificationHash ? ` &nbsp;·&nbsp; Badge ID: <span style="font-family:monospace;">${escHtml(opts.verificationHash)}</span>` : ''}</div>`
                        : ''
                    }
                  </td>
                </tr>
              </table>

              <div style="background:#F9F7F2;border-left:3px solid #10B981;padding:14px 16px;border-radius:6px;margin-bottom:22px;">
                <div style="font-size:12px;font-weight:700;color:#0D1117;margin-bottom:4px;">How to claim your interview slot:</div>
                <div style="font-size:13px;line-height:1.6;color:#4B5563;">
                  Share your code <strong>${escHtml(opts.interviewCode)}</strong> directly on <a href="https://wa.me/919084718101?text=${encodeURIComponent(`Hi Celoris! My verified Interview Code is ${opts.interviewCode}. I would like to schedule my interview slot.`)}" style="color:#059669;font-weight:700;text-decoration:none;">WhatsApp (+91 90847 18101)</a>, reply to this email (<a href="mailto:support@celorisdesigns.com" style="color:#059669;text-decoration:none;">support@celorisdesigns.com</a>), or present it in the Celoris Interview Room to fast-track your interview.
                </div>
              </div>

              <div style="text-align:center;">
                <a href="${escHtml(ctaHref)}" style="display:inline-block;background:#10B981;color:#0B0F14;font-size:13px;font-weight:800;padding:12px 24px;border-radius:8px;text-decoration:none;">
                  ${escHtml(ctaLabel)}
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#F9F7F2;padding:16px 28px;border-top:1px solid #E5E1D8;font-size:11.5px;color:#6B7280;text-align:center;">
              Celoris Designs LLP · Verified Skill &amp; Opportunity Ecosystem · <a href="${SITE}" style="color:#059669;text-decoration:none;">celorisdesigns.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      replyTo: { name: 'Celoris Hiring Desk', email: 'support@celorisdesigns.com' },
      to: [{ email: opts.toEmail, name: opts.toName || opts.toEmail }],
      subject: `Your Celoris Interview Code: ${opts.interviewCode}`,
      htmlContent,
    }),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    console.error('[interview-code] Brevo send failed:', res.status, errText)
  }
}
