import { NextRequest, NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase-server'
import { createSupabaseClientForServer } from '@/lib/supabase-client'

export const dynamic = 'force-dynamic'

const ALLOWED_DECLARATIONS = new Set(['student', 'teacher', 'creator'])
const LOCKED_ROLES = new Set(['student', 'creator', 'tutor', 'trainer', 'instructor'])
const ADMIN_ROLES = new Set(['admin', 'superadmin'])

export async function POST(request: NextRequest) {
  try {
    const authClient = await createRouteClient()
    const { data: { user }, error: authError } = await authClient.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const declaredRole = typeof body.role === 'string' ? body.role.trim().toLowerCase() : ''

    if (!ALLOWED_DECLARATIONS.has(declaredRole)) {
      return NextResponse.json(
        { error: 'Invalid role selection. Choose student, teacher, or creator.' },
        { status: 400 }
      )
    }

    const supabaseAdmin = createSupabaseClientForServer() as any

    const { data: existingUser, error: fetchError } = await supabaseAdmin
      .from('users')
      .select('id, role, requested_role, role_declared_at')
      .eq('id', user.id)
      .maybeSingle()

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    const currentRole = (existingUser?.role || '').toLowerCase()

    if (ADMIN_ROLES.has(currentRole)) {
      return NextResponse.json(
        { error: 'Admin accounts are managed separately and cannot be changed here.' },
        { status: 403 }
      )
    }

    if (existingUser?.role_declared_at || existingUser?.requested_role || LOCKED_ROLES.has(currentRole)) {
      return NextResponse.json(
        { error: 'Your role has already been declared and locked. Only an admin can change it.' },
        { status: 409 }
      )
    }

    const now = new Date().toISOString()

    if (declaredRole === 'teacher') {
      const { error: updateError } = await supabaseAdmin
        .from('users')
        .upsert(
          {
            id: user.id,
            username: user.user_metadata?.username || user.email?.split('@')[0] || `user_${user.id.slice(0, 8)}`,
            requested_role: 'teacher',
            role_declared_at: now,
            updated_at: now,
          },
          { onConflict: 'id' }
        )

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        status: 'pending_approval',
        requested_role: 'teacher',
        role_declared_at: now,
        message: 'Teacher role requested! Your request has been locked and sent for admin approval.',
      })
    }

    // Student or Creator: lock in immediately
    const { error: updateUserError } = await supabaseAdmin
      .from('users')
      .upsert(
        {
          id: user.id,
          username: user.user_metadata?.username || user.email?.split('@')[0] || `user_${user.id.slice(0, 8)}`,
          role: declaredRole,
          requested_role: null,
          role_declared_at: now,
          updated_at: now,
        },
        { onConflict: 'id' }
      )

    if (updateUserError) {
      return NextResponse.json({ error: updateUserError.message }, { status: 500 })
    }

    // Sync profiles row if one exists so AuthProvider sees the updated role
    const { data: existingProfile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle()

    if (existingProfile) {
      await supabaseAdmin
        .from('profiles')
        .update({ role: declaredRole, updated_at: now })
        .eq('id', user.id)
    }

    return NextResponse.json({
      success: true,
      status: 'declared',
      role: declaredRole,
      requested_role: null,
      role_declared_at: now,
      message: `Your account role is now set to ${declaredRole === 'student' ? 'Student' : 'Creator'} and locked.`,
    })
  } catch (error: any) {
    console.error('Error declaring user role:', error)
    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
