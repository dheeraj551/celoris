import { NextRequest, NextResponse } from 'next/server'
import { authenticateAdmin } from '@/lib/admin-auth'
import { createSupabaseClientForServer } from '@/lib/supabase-client'

export const dynamic = 'force-dynamic'

const ASSIGNABLE_ROLES = new Set(['user', 'student', 'tutor', 'creator'])
const ADMIN_ROLES = new Set(['admin', 'superadmin'])

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateAdmin(request)
    if (!auth.success) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id: userId } = await params
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const body = await request.json().catch(() => ({}))
    const action = typeof body.action === 'string' ? body.action.trim().toLowerCase() : ''
    const requestedNewRole = typeof body.role === 'string' ? body.role.trim().toLowerCase() : ''

    const supabaseAdmin = createSupabaseClientForServer() as any

    const { data: targetUser, error: fetchError } = await supabaseAdmin
      .from('users')
      .select('id, role, requested_role, role_declared_at')
      .eq('id', userId)
      .maybeSingle()

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Keep admin accounts protected from accidental changes via user role switcher
    if (ADMIN_ROLES.has((targetUser.role || '').toLowerCase())) {
      return NextResponse.json(
        { error: 'Admin account roles cannot be modified from this control.' },
        { status: 403 }
      )
    }

    const now = new Date().toISOString()

    // Reject pending teacher request: clears requested_role and unlocks so user can re-declare if desired
    if (action === 'reject_teacher') {
      const { error: rejectError } = await supabaseAdmin
        .from('users')
        .update({
          requested_role: null,
          role_declared_at: null,
          updated_at: now,
        })
        .eq('id', userId)

      if (rejectError) {
        return NextResponse.json({ error: rejectError.message }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        role: targetUser.role || 'user',
        requested_role: null,
        role_declared_at: null,
      })
    }

    const nextRole = action === 'approve_teacher' ? 'tutor' : requestedNewRole

    if (!ASSIGNABLE_ROLES.has(nextRole)) {
      return NextResponse.json(
        { error: 'Invalid role. Allowed roles: user, student, tutor, creator.' },
        { status: 400 }
      )
    }

    const nextDeclaredAt = nextRole === 'user' ? null : (targetUser.role_declared_at || now)

    const { error: updateUserError } = await supabaseAdmin
      .from('users')
      .update({
        role: nextRole,
        requested_role: null,
        role_declared_at: nextDeclaredAt,
        updated_at: now,
      })
      .eq('id', userId)

    if (updateUserError) {
      return NextResponse.json({ error: updateUserError.message }, { status: 500 })
    }

    // Sync profiles table if a row exists
    const { data: existingProfile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle()

    if (existingProfile) {
      await supabaseAdmin
        .from('profiles')
        .update({ role: nextRole === 'user' ? null : nextRole, updated_at: now })
        .eq('id', userId)
    }

    return NextResponse.json({
      success: true,
      role: nextRole,
      requested_role: null,
      role_declared_at: nextDeclaredAt,
    })
  } catch (error: any) {
    console.error('Admin role update error:', error)
    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
