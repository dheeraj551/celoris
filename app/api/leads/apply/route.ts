import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createRouteClient } from '@/lib/supabase-server'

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

    return NextResponse.json(result)
  } catch (err: any) {
    console.error('[POST /api/leads/apply]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to submit application' },
      { status: 500 }
    )
  }
}
