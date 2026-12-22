import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { PROMPT_ITEMS } from '@/components/prompt-box/promptData'

export const dynamic = 'force-dynamic'

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function GET() {
  const admin = getAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 })
  }

  try {
    const [jobsRes, leadsRes, appsRes, jobsCountRes, leadsCountRes] = await Promise.all([
      admin
        .from('certified_jobs')
        .select('id, title, location, salary_range, work_mode, required_skills, description, created_at')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(12),
      admin
        .from('leads')
        .select('id, name, course, mode, location, budget, requirement, status, created_at')
        .eq('source', 'website_learn_page')
        .neq('status', 'closed')
        .order('created_at', { ascending: false })
        .limit(12),
      admin.from('lead_applications').select('lead_id'),
      admin
        .from('certified_jobs')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'active'),
      admin
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('source', 'website_learn_page')
        .neq('status', 'closed'),
    ])

    const appCounts: Record<string, number> = {}
    for (const row of appsRes.data || []) {
      appCounts[row.lead_id] = (appCounts[row.lead_id] || 0) + 1
    }

    const jobs = (jobsRes.data || []).map((j: any) => ({
      id: j.id,
      title: j.title,
      location: j.location || 'Remote',
      budget: j.salary_range || 'Project-Based',
      workMode: j.work_mode || 'Remote',
      skills: Array.isArray(j.required_skills) ? j.required_skills.slice(0, 4) : [],
      description: j.description || '',
    }))

    const inquiries = (leadsRes.data || [])
      .map((l: any) => {
        const appliedCount = appCounts[l.id] || 0
        return {
          id: l.id,
          studentName: l.name || 'Student',
          course: l.course || '1-on-1 Training',
          mode: l.mode || 'Online',
          location: l.location || 'India',
          budget: l.budget || '₹5,000/month',
          requirement: l.requirement || 'Looking for a verified 1-on-1 trainer on Celoris.',
          appliedCount,
          maxApplicants: 3,
        }
      })
      .filter((i: any) => i.appliedCount < 3)

    const promptDrops = PROMPT_ITEMS.slice(0, 6).map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      modelTag: p.modelTag,
      previewImage: p.previewImage,
      videoUrl: p.videoUrl || null,
      shortSummary: p.shortSummary,
    }))

    const ambientVideos = PROMPT_ITEMS.filter((p) => Boolean(p.videoUrl))
      .slice(0, 5)
      .map((p) => p.videoUrl as string)

    return NextResponse.json({
      updatedAt: new Date().toISOString(),
      stats: {
        openJobs: jobsCountRes.count || jobs.length,
        openInquiries: leadsCountRes.count || inquiries.length,
        totalApplications: (appsRes.data || []).length,
      },
      jobs,
      inquiries,
      promptDrops,
      ambientVideos,
    })
  } catch (err: any) {
    console.error('[GET /api/live-monitor]', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to load live monitor data' },
      { status: 500 }
    )
  }
}
