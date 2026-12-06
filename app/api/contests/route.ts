import { NextRequest, NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase-server'
import { createSupabaseClientForServer } from '@/lib/supabase-client'

export const dynamic = 'force-dynamic'

async function getCurrentUserId(): Promise<string | null> {
  try {
    const client: any = await createRouteClient()
    const {
      data: { user },
    } = await client.auth.getUser()
    return user?.id ?? null
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  try {
    const admin: any = createSupabaseClientForServer()
    const userId = await getCurrentUserId()
    const contestIdParam = req.nextUrl.searchParams.get('contestId')

    const { data: contests, error: contestsError } = await admin
      .from('sunday_contests')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('starts_at', { ascending: true })

    if (contestsError) throw contestsError

    const contestList = contests || []

    // Fetch all entries (small weekly set) to compute per-contest counts, winners, and live gallery
    const { data: allEntries, error: entriesError } = await admin
      .from('sunday_contest_entries')
      .select(
        'id, contest_id, user_id, creator_name, creator_handle, title, caption, media_url, media_source, thumbnail_url, tools_used, votes_count, winner_rank, credits_awarded, created_at'
      )
      .order('winner_rank', { ascending: true, nullsFirst: false })
      .order('votes_count', { ascending: false })
      .order('created_at', { ascending: false })

    if (entriesError) throw entriesError

    const entriesList = allEntries || []
    const countsByContest: Record<string, number> = {}
    const winnersByContest: Record<string, any[]> = {}

    for (const entry of entriesList) {
      countsByContest[entry.contest_id] = (countsByContest[entry.contest_id] || 0) + 1
      if (entry.winner_rank && [1, 2, 3].includes(entry.winner_rank)) {
        if (!winnersByContest[entry.contest_id]) winnersByContest[entry.contest_id] = []
        winnersByContest[entry.contest_id].push(entry)
      }
    }

    const enrichedContests = contestList.map((c: any) => ({
      ...c,
      entries_count: countsByContest[c.id] || 0,
      winners: (winnersByContest[c.id] || []).sort((a, b) => (a.winner_rank || 99) - (b.winner_rank || 99)),
    }))

    const activeContest =
      enrichedContests.find((c: any) => c.id === contestIdParam) ||
      enrichedContests.find((c: any) => c.status === 'open') ||
      enrichedContests[0] ||
      null

    const activeEntries = activeContest
      ? entriesList.filter((e: any) => e.contest_id === activeContest.id)
      : []

    let walletBalance: number | null = null
    let userVotedEntryIds: string[] = []
    let userEnteredContestIds: string[] = []

    if (userId) {
      const [{ data: userRow }, { data: votesRows }] = await Promise.all([
        admin.from('users').select('wallet_balance').eq('id', userId).maybeSingle(),
        admin.from('sunday_contest_votes').select('entry_id').eq('user_id', userId),
      ])

      walletBalance = userRow ? Number(userRow.wallet_balance || 0) : 0
      userVotedEntryIds = (votesRows || []).map((v: any) => v.entry_id)
      userEnteredContestIds = entriesList
        .filter((e: any) => e.user_id === userId)
        .map((e: any) => e.contest_id)
    }

    return NextResponse.json({
      contests: enrichedContests,
      activeContestId: activeContest?.id ?? null,
      entries: activeEntries,
      signedIn: Boolean(userId),
      walletBalance,
      userVotedEntryIds,
      userEnteredContestIds,
    })
  } catch (err: any) {
    console.error('[contests GET]', err)
    return NextResponse.json(
      { error: err?.message || 'Could not load Sunday Contests.' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) {
    return NextResponse.json(
      { error: 'Please sign in to participate or vote in Sunday Contests.' },
      { status: 401 }
    )
  }

  const body = await req.json().catch(() => ({}))
  const action = body?.action
  const admin: any = createSupabaseClientForServer()

  try {
    if (action === 'submit') {
      const contestId = String(body?.contestId || '').trim()
      const title = String(body?.title || '').trim()
      const caption = String(body?.caption || '').trim()
      const mediaUrl = String(body?.mediaUrl || '').trim()
      const mediaSource = body?.mediaSource === 'link' ? 'link' : 'upload'
      const toolsUsed = String(body?.toolsUsed || '').trim()

      if (!contestId) {
        return NextResponse.json({ error: 'Select a contest to enter.' }, { status: 400 })
      }
      if (title.length < 3 || title.length > 100) {
        return NextResponse.json(
          { error: 'Reel title must be between 3 and 100 characters.' },
          { status: 400 }
        )
      }
      if (!mediaUrl || (!mediaUrl.startsWith('/api/social/media/') && !/^https?:\/\//i.test(mediaUrl))) {
        return NextResponse.json(
          { error: 'Upload a Reel video or provide a valid public video URL.' },
          { status: 400 }
        )
      }

      const { data, error } = await admin.rpc('sunday_contest_submit_entry', {
        p_user: userId,
        p_contest_id: contestId,
        p_title: title,
        p_caption: caption || null,
        p_media_url: mediaUrl,
        p_media_source: mediaSource,
        p_tools_used: toolsUsed || null,
      })

      if (error) throw error
      if (!data?.ok) {
        return NextResponse.json(
          {
            error: data?.error || 'Could not reserve your seat.',
            requiredCredits: data?.requiredCredits,
            walletBalance: data?.walletBalance,
          },
          { status: 400 }
        )
      }

      return NextResponse.json(data)
    }

    if (action === 'vote') {
      const entryId = String(body?.entryId || '').trim()
      if (!entryId) {
        return NextResponse.json({ error: 'Missing submission ID.' }, { status: 400 })
      }

      const { data, error } = await admin.rpc('sunday_contest_toggle_vote', {
        p_user: userId,
        p_entry_id: entryId,
      })

      if (error) throw error
      if (!data?.ok) {
        return NextResponse.json({ error: data?.error || 'Could not update vote.' }, { status: 400 })
      }

      return NextResponse.json(data)
    }

    return NextResponse.json({ error: 'Unknown contest action.' }, { status: 400 })
  } catch (err: any) {
    console.error('[contests POST]', action, err)
    return NextResponse.json(
      { error: err?.message || 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}
