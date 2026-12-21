import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

const MAX_APPLICANTS = 3

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function GET() {
  const admin = getAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  try {
    const [{ data: leads, error: leadsError }, { data: applications, error: appsError }] =
      await Promise.all([
        admin
          .from('leads')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200),
        admin
          .from('lead_applications')
          .select('id, lead_id, trainer_id, trainer_name, trainer_email, created_at')
          .order('created_at', { ascending: true }),
      ])

    if (leadsError) throw leadsError
    if (appsError) throw appsError

    const appsByLead = new Map<string, Array<{
      id: string
      lead_id: string
      trainer_id: string
      trainer_name: string | null
      trainer_email: string | null
      created_at: string
    }>>()

    for (const app of applications || []) {
      const list = appsByLead.get(app.lead_id) || []
      list.push(app)
      appsByLead.set(app.lead_id, list)
    }

    const inquiries = (leads || []).map((lead: any) => {
      const applicants = appsByLead.get(lead.id) || []
      const appliedCount = applicants.length
      const isClosed =
        String(lead.status || '').toLowerCase() === 'closed' || appliedCount >= MAX_APPLICANTS
      return {
        ...lead,
        status: isClosed ? 'closed' : lead.status || 'open',
        appliedCount,
        maxApplicants: MAX_APPLICANTS,
        applicants,
      }
    })

    const stats = {
      total: inquiries.length,
      open: inquiries.filter((i: any) => i.status !== 'closed').length,
      withApplicants: inquiries.filter((i: any) => i.appliedCount > 0).length,
      closed: inquiries.filter((i: any) => i.status === 'closed').length,
      totalApplications: (applications || []).length,
    }

    return NextResponse.json({ inquiries, stats })
  } catch (err: any) {
    console.error('[GET /api/admin/inquiries]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to load inquiries' },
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
    const trainerName = String(body?.trainerName || '').trim() || 'Offline Trainer (Admin)'
    const trainerEmail = String(body?.trainerEmail || '').trim().toLowerCase() || null

    if (!leadId) {
      return NextResponse.json({ error: 'leadId is required' }, { status: 400 })
    }

    // Check current count before inserting
    const { count: currentCount } = await admin
      .from('lead_applications')
      .select('id', { count: 'exact', head: true })
      .eq('lead_id', leadId)

    if ((currentCount || 0) >= MAX_APPLICANTS) {
      await admin.from('leads').update({ status: 'closed' }).eq('id', leadId)
      return NextResponse.json(
        { error: 'Maximum of 3 trainers already reached for this inquiry.' },
        { status: 409 }
      )
    }

    const offlineTrainerId = crypto.randomUUID()
    const { data: inserted, error: insErr } = await admin
      .from('lead_applications')
      .insert({
        lead_id: leadId,
        trainer_id: offlineTrainerId,
        trainer_name: trainerName,
        trainer_email: trainerEmail,
      })
      .select('id, lead_id, trainer_id, trainer_name, trainer_email, created_at')
      .single()

    if (insErr) throw insErr

    const newCount = (currentCount || 0) + 1
    const autoClosed = newCount >= MAX_APPLICANTS
    if (autoClosed) {
      await admin.from('leads').update({ status: 'closed' }).eq('id', leadId)
    }

    return NextResponse.json({
      ok: true,
      application: inserted,
      appliedCount: newCount,
      autoClosed,
    })
  } catch (err: any) {
    console.error('[POST /api/admin/inquiries]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to add offline trainer application' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const admin = getAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  try {
    const body = await request.json()
    const leadId = String(body?.leadId || '').trim()
    const status = String(body?.status || '').trim().toLowerCase()

    if (!leadId || !['open', 'contacted', 'closed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid leadId or status' }, { status: 400 })
    }

    const { error } = await admin.from('leads').update({ status }).eq('id', leadId)
    if (error) throw error

    return NextResponse.json({ ok: true, leadId, status })
  } catch (err: any) {
    console.error('[PATCH /api/admin/inquiries]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to update inquiry status' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const admin = getAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  try {
    const applicationId = request.nextUrl.searchParams.get('applicationId')?.trim()
    const leadId = request.nextUrl.searchParams.get('leadId')?.trim()

    if (!applicationId || !leadId) {
      return NextResponse.json({ error: 'applicationId and leadId are required' }, { status: 400 })
    }

    const { error: delErr } = await admin
      .from('lead_applications')
      .delete()
      .eq('id', applicationId)

    if (delErr) throw delErr

    // Recompute remaining applicants and reopen lead if below 3
    const { count } = await admin
      .from('lead_applications')
      .select('id', { count: 'exact', head: true })
      .eq('lead_id', leadId)

    if ((count || 0) < MAX_APPLICANTS) {
      await admin.from('leads').update({ status: 'open' }).eq('id', leadId)
    }

    return NextResponse.json({ ok: true, remainingCount: count || 0 })
  } catch (err: any) {
    console.error('[DELETE /api/admin/inquiries]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to remove application' },
      { status: 500 }
    )
  }
}
