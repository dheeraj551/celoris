import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase-server'
import { createSupabaseClientForServer } from '@/lib/supabase-client'

const REFERRAL_REWARD_CREDITS = 250
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function creditUserWallet(supabase: any, userId: string, amount: number, description: string) {
  const [{ data: u }, { data: p }] = await Promise.all([
    supabase.from('users').select('wallet_balance').eq('id', userId).maybeSingle(),
    supabase.from('profiles').select('wallet_balance').eq('id', userId).maybeSingle(),
  ])

  const currentUsersBal = Number(u?.wallet_balance ?? 0)
  const currentProfilesBal = Number(p?.wallet_balance ?? 0)
  const baseBal = Math.max(currentUsersBal, currentProfilesBal)
  const nextBal = baseBal + amount

  await Promise.all([
    supabase.from('users').update({ wallet_balance: nextBal }).eq('id', userId),
    supabase.from('profiles').update({ wallet_balance: nextBal }).eq('id', userId),
    supabase.from('wallet_transactions').insert({
      user_id: userId,
      amount,
      type: 'referral_bonus',
      description,
    }),
  ])

  return nextBal
}

export async function GET() {
  try {
    const routeClient = await createRouteClient()
    const {
      data: { user },
    } = await routeClient.auth.getUser()

    if (!user) {
      return NextResponse.json({ signedIn: false, invitedCount: 0, creditsEarned: 0 })
    }

    const supabase = createSupabaseClientForServer()
    const [{ data: invitedRows }, { data: claimedRow }] = await Promise.all([
      supabase
        .from('creator_referrals')
        .select('id, credits_awarded, created_at')
        .eq('referrer_id', user.id),
      supabase
        .from('creator_referrals')
        .select('id')
        .eq('referred_id', user.id)
        .maybeSingle(),
    ])

    const invitedCount = (invitedRows || []).length
    const creditsEarned = (invitedRows || []).reduce(
      (sum: number, r: any) => sum + Number(r?.credits_awarded ?? REFERRAL_REWARD_CREDITS),
      0
    )

    return NextResponse.json({
      signedIn: true,
      referralCode: user.id,
      invitedCount,
      creditsEarned,
      hasClaimedReferral: !!claimedRow,
      rewardPerInvite: REFERRAL_REWARD_CREDITS,
    })
  } catch (err: any) {
    console.error('GET /api/referrals error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to load referrals' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const routeClient = await createRouteClient()
    const {
      data: { user },
    } = await routeClient.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const rawRef = String(body?.ref || '').trim()

    if (!UUID_RE.test(rawRef)) {
      return NextResponse.json({ error: 'Invalid referral code' }, { status: 400 })
    }

    if (rawRef.toLowerCase() === user.id.toLowerCase()) {
      return NextResponse.json({ error: 'Cannot refer your own account' }, { status: 400 })
    }

    const supabase = createSupabaseClientForServer()

    // Ensure referrer exists
    const { data: referrerProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', rawRef)
      .maybeSingle()

    if (!referrerProfile) {
      return NextResponse.json({ error: 'Referrer not found' }, { status: 404 })
    }

    // Attempt unique insert (referred_id is UNIQUE — prevents duplicate claims)
    const { error: insertErr } = await supabase.from('creator_referrals').insert({
      referrer_id: rawRef,
      referred_id: user.id,
      credits_awarded: REFERRAL_REWARD_CREDITS,
    })

    if (insertErr) {
      if (insertErr.code === '23505') {
        return NextResponse.json({ success: true, alreadyClaimed: true, creditsAwarded: 0 })
      }
      throw insertErr
    }

    // Award +250 Credits to BOTH the referrer and the newly referred creator
    await Promise.all([
      creditUserWallet(
        supabase,
        rawRef,
        REFERRAL_REWARD_CREDITS,
        'Creator Referral Bonus (+250 Credits for inviting a friend)'
      ),
      creditUserWallet(
        supabase,
        user.id,
        REFERRAL_REWARD_CREDITS,
        'Welcome Referral Bonus (+250 Credits from creator invite)'
      ),
    ])

    return NextResponse.json({
      success: true,
      alreadyClaimed: false,
      creditsAwarded: REFERRAL_REWARD_CREDITS,
    })
  } catch (err: any) {
    console.error('POST /api/referrals error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to claim referral' }, { status: 500 })
  }
}
