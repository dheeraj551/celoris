'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Briefcase,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import { createClient } from '@/lib/supabase-client';
import type { PulseEvent, DailyPoll } from '@/app/api/social/pulse/route';

interface CelorisLivePulseStripProps {
  onPollVoted?: (xpAwarded: number) => void;
  onDripSlotLoaded?: (dripSlot: number) => void;
}

export const CelorisLivePulseStrip: React.FC<CelorisLivePulseStripProps> = ({
  onPollVoted,
  onDripSlotLoaded,
}) => {
  const [events, setEvents] = useState<PulseEvent[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [poll, setPoll] = useState<DailyPoll | null>(null);
  const [votedOptionId, setVotedOptionId] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number>(1);

  // 1. Fetch real platform milestones + daily creator poll
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetch('/api/social/pulse', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!mounted) return;
        if (Array.isArray(data.events)) setEvents(data.events);
        if (data.poll) {
          setPoll(data.poll);
          try {
            const saved = localStorage.getItem(`celoris_poll_vote_${data.poll.id}`);
            if (saved) setVotedOptionId(saved);
          } catch {}
        }
        if (typeof data.dripSlot === 'number' && onDripSlotLoaded) {
          onDripSlotLoaded(data.dripSlot);
        }
      } catch {}
    };
    load();
    const refreshId = window.setInterval(load, 90_000);
    return () => {
      mounted = false;
      window.clearInterval(refreshId);
    };
  }, [onDripSlotLoaded]);

  // 2. Real Supabase Realtime Presence for live active creators count
  useEffect(() => {
    let channel: any = null;
    try {
      const supabase = createClient();
      const sessionKey = `visitor_${Math.random().toString(36).slice(2, 10)}`;
      channel = supabase.channel('celoris:social-presence', {
        config: { presence: { key: sessionKey } },
      });

      channel
        .on('presence', { event: 'sync' }, () => {
          const state = channel.presenceState();
          const count = Object.keys(state || {}).length;
          setOnlineCount(Math.max(1, count));
        })
        .subscribe(async (status: string) => {
          if (status === 'SUBSCRIBED') {
            await channel.track({ online_at: new Date().toISOString() });
          }
        });
    } catch {}

    return () => {
      try {
        if (channel) {
          const supabase = createClient();
          supabase.removeChannel(channel);
        }
      } catch {}
    };
  }, []);

  // 3. Gently rotate the live milestone ticker every 5.5s
  useEffect(() => {
    if (events.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % events.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [events.length]);

  const handleVote = async (optionId: string) => {
    if (!poll || votedOptionId || voting) return;
    setVoting(true);
    setVotedOptionId(optionId);
    try {
      localStorage.setItem(`celoris_poll_vote_${poll.id}`, optionId);
    } catch {}

    try {
      const res = await fetch('/api/social/pulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollId: poll.id, optionId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.poll) setPoll(data.poll);
        if (onPollVoted && data.xpAwarded) onPollVoted(data.xpAwarded);
      }
    } catch {} finally {
      setVoting(false);
    }
  };

  const currentEvent = events[activeIdx];
  const totalVotes = poll ? poll.options.reduce((sum, o) => sum + o.votes, 0) : 0;

  const renderEventIcon = (type: PulseEvent['type']) => {
    if (type === 'certification') return <Award className="w-3.5 h-3.5 text-[#d9ff00]" />;
    if (type === 'job') return <Briefcase className="w-3.5 h-3.5 text-emerald-400" />;
    if (type === 'inquiry') return <GraduationCap className="w-3.5 h-3.5 text-cyan-300" />;
    return <Sparkles className="w-3.5 h-3.5 text-amber-300" />;
  };

  return (
    <div className="space-y-3 mb-4">
      {/* Live Real-Time Platform Pulse Bar */}
      {currentEvent && (
        <Link
          href={currentEvent.href}
          className="group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#0b0f17] hover:bg-[#101622] border border-white/[0.08] hover:border-emerald-400/40 transition-all"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300 shrink-0">
              <Radio className="w-3 h-3 animate-pulse" />
              <span>{onlineCount} LIVE</span>
            </span>
            <span className="shrink-0">{renderEventIcon(currentEvent.type)}</span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-neutral-100 group-hover:text-emerald-300 truncate transition-colors">
                {currentEvent.label}
              </div>
              <div className="text-[10.5px] text-neutral-400 truncate">
                {currentEvent.meta} · {currentEvent.timeAgo}
              </div>
            </div>
          </div>

          <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-emerald-300 shrink-0 transition-colors" />
        </Link>
      )}

      {/* Daily 1-Tap Creator Poll (+10 XP) */}
      {poll && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <BarChart3 className="w-3.5 h-3.5" />
              </span>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                Daily Creator Poll · {poll.category}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#d9ff00]/15 border border-[#d9ff00]/30 text-[#d9ff00] text-[10px] font-mono font-bold">
              {votedOptionId ? `+${poll.xpReward} XP Earned` : `+${poll.xpReward} XP`}
            </span>
          </div>

          <h3 className="text-sm font-extrabold text-white leading-snug">
            {poll.question}
          </h3>

          <div className="space-y-2">
            {poll.options.map((opt) => {
              const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
              const isSelected = votedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(votedOptionId) || voting}
                  onClick={() => handleVote(opt.id)}
                  className={`relative w-full text-left px-3.5 py-2.5 rounded-xl border overflow-hidden transition-all ${
                    isSelected
                      ? 'border-emerald-400/60 bg-emerald-500/10'
                      : votedOptionId
                        ? 'border-white/[0.06] bg-white/[0.02]'
                        : 'border-white/10 bg-white/[0.03] hover:border-emerald-400/45 hover:bg-white/[0.06] cursor-pointer'
                  }`}
                >
                  {votedOptionId && (
                    <div
                      className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                        isSelected ? 'bg-emerald-500/20' : 'bg-white/[0.05]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-neutral-100 flex items-center gap-1.5">
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      <span>{opt.label}</span>
                    </span>
                    {votedOptionId && (
                      <span className="font-mono font-bold text-neutral-300 shrink-0">{pct}%</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-neutral-500">
            <span>{totalVotes} creators voted today</span>
            <span>{votedOptionId ? 'Thanks for voting!' : 'Tap an option to vote'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
