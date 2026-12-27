import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { PROMPT_ITEMS } from '@/components/prompt-box/promptData';

export const dynamic = 'force-dynamic';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export interface PulseEvent {
  id: string;
  type: 'certification' | 'job' | 'inquiry' | 'prompt';
  label: string;
  meta: string;
  href: string;
  timeAgo: string;
}

export interface DailyPoll {
  id: string;
  question: string;
  category: string;
  xpReward: number;
  options: { id: string; label: string; votes: number }[];
}

const DAILY_POLL_ROTATION: Omit<DailyPoll, 'id'>[] = [
  {
    question: 'Which short-form editing style wins the highest client retainers right now?',
    category: 'Video & Reels',
    xpReward: 10,
    options: [
      { id: 'a', label: 'Fast kinetic captions & punch-ins', votes: 42 },
      { id: 'b', label: 'Clean minimal cinema + sound design', votes: 58 },
      { id: 'c', label: 'AI B-roll + documentary storytelling', votes: 31 },
    ],
  },
  {
    question: 'What should be the theme for this Sunday’s 5,000-Credit Reel Contest?',
    category: 'Sunday Contest',
    xpReward: 10,
    options: [
      { id: 'a', label: '15s Cinematic Product Commercial', votes: 49 },
      { id: 'b', label: 'Before/After Color Grade Breakdown', votes: 36 },
      { id: 'c', label: 'AI Visual Storytelling (No Stock Footage)', votes: 64 },
    ],
  },
  {
    question: 'Which skill badge are you planning to unlock next in the Job Center?',
    category: 'Careers & Badges',
    xpReward: 10,
    options: [
      { id: 'a', label: 'Creative Video Editor (Reels & YouTube)', votes: 53 },
      { id: 'b', label: 'Graphic Designer (Branding & Social)', votes: 39 },
      { id: 'c', label: 'Instagram & Meta Growth Specialist', votes: 44 },
    ],
  },
  {
    question: 'How do you prefer learning a new creative or AI tool?',
    category: 'Learning',
    xpReward: 10,
    options: [
      { id: 'a', label: '1-on-1 live mentor with real project feedback', votes: 61 },
      { id: 'b', label: 'Reverse-engineering prompts in Prompt Box', votes: 37 },
      { id: 'c', label: 'Entering weekly contests under a deadline', votes: 29 },
    ],
  },
];

// Lightweight in-memory vote tally delta per server instance (instant feel)
const voteDeltas: Record<string, Record<string, number>> = {};

function formatRelative(iso?: string | null): string {
  if (!iso) return 'Today';
  const diffMs = Date.now() - Date.parse(iso);
  if (Number.isNaN(diffMs) || diffMs < 0) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getTodayPoll(): DailyPoll {
  // IST date key so polls rotate cleanly at midnight IST
  const istNow = new Date(Date.now() + 5.5 * 3600 * 1000);
  const dayNumber = Math.floor(istNow.getTime() / (24 * 3600 * 1000));
  const dateKey = istNow.toISOString().slice(0, 10);
  const template = DAILY_POLL_ROTATION[dayNumber % DAILY_POLL_ROTATION.length];
  const pollId = `poll_${dateKey}`;
  const deltas = voteDeltas[pollId] || {};

  return {
    id: pollId,
    question: template.question,
    category: template.category,
    xpReward: template.xpReward,
    options: template.options.map((opt) => ({
      ...opt,
      votes: opt.votes + (deltas[opt.id] || 0),
    })),
  };
}

export async function GET() {
  const admin = getAdminClient();
  const events: PulseEvent[] = [];

  // 3-hour slot index so the feed smoothly surfaces fresh reels around the clock
  const dripSlot = Math.floor(Date.now() / (3 * 3600 * 1000));

  if (admin) {
    try {
      const [badgesRes, jobsRes, leadsRes, appsRes] = await Promise.all([
        admin
          .from('job_center_badges')
          .select('id, badge_title, score, created_at')
          .order('created_at', { ascending: false })
          .limit(4),
        admin
          .from('certified_jobs')
          .select('id, title, salary_range, location, created_at')
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(5),
        admin
          .from('leads')
          .select('id, name, course, location, created_at')
          .eq('source', 'website_learn_page')
          .neq('status', 'closed')
          .order('created_at', { ascending: false })
          .limit(4),
        admin.from('lead_applications').select('lead_id'),
      ]);

      const appCounts: Record<string, number> = {};
      for (const row of appsRes.data || []) {
        appCounts[row.lead_id] = (appCounts[row.lead_id] || 0) + 1;
      }

      for (const b of badgesRes.data || []) {
        events.push({
          id: `badge_${b.id}`,
          type: 'certification',
          label: `Creator passed ${b.badge_title || 'Skill Certification'}${b.score ? ` (${b.score}%)` : ''}`,
          meta: 'Verified Badge Unlocked',
          href: '/job-center',
          timeAgo: formatRelative(b.created_at),
        });
      }

      for (const j of jobsRes.data || []) {
        events.push({
          id: `job_${j.id}`,
          type: 'job',
          label: `New role live: ${j.title}`,
          meta: `${j.salary_range || 'Remote'} · ${j.location || 'India'}`,
          href: '/job-center',
          timeAgo: formatRelative(j.created_at),
        });
      }

      for (const l of leadsRes.data || []) {
        const applied = appCounts[l.id] || 0;
        if (applied >= 3) continue;
        const firstName = String(l.name || 'Student').trim().split(/\s+/)[0];
        events.push({
          id: `lead_${l.id}`,
          type: 'inquiry',
          label: `${firstName} requested 1-on-1 ${l.course || 'Training'} (${l.location || 'Online'})`,
          meta: `${applied}/3 trainers applied · 0% Commission`,
          href: '/teach',
          timeAgo: formatRelative(l.created_at),
        });
      }
    } catch (err) {
      console.error('[social/pulse] Supabase fetch error:', err);
    }
  }

  // Always include the latest Prompt Box drop
  const latestPrompt = PROMPT_ITEMS[0];
  if (latestPrompt) {
    events.push({
      id: `prompt_${latestPrompt.id}`,
      type: 'prompt',
      label: `Fresh in Prompt Box: ${latestPrompt.title.split('—')[0].trim()}`,
      meta: latestPrompt.aspectRatio || 'Editorial Prompt',
      href: '/prompt-box',
      timeAgo: 'Featured',
    });
  }

  return NextResponse.json({
    ok: true,
    dripSlot,
    events: events.slice(0, 12),
    poll: getTodayPoll(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const pollId = String(body?.pollId || '');
    const optionId = String(body?.optionId || '');
    if (!pollId || !optionId) {
      return NextResponse.json({ error: 'pollId and optionId required' }, { status: 400 });
    }
    if (!voteDeltas[pollId]) voteDeltas[pollId] = {};
    voteDeltas[pollId][optionId] = (voteDeltas[pollId][optionId] || 0) + 1;

    return NextResponse.json({
      ok: true,
      xpAwarded: 10,
      poll: getTodayPoll(),
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
