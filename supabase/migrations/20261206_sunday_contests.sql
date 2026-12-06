-- Celoris Sunday Creative Reel Contests
-- Skill-based weekly Reel contest: 500 Celoris credits entry seat,
-- 5,000 non-withdrawable in-app credits prize pool split across Top 3 (3,000 / 1,250 / 750).

create table if not exists public.sunday_contests (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  code text not null,
  title text not null,
  theme text not null,
  description text not null,
  entry_fee_credits int not null default 500 check (entry_fee_credits >= 0),
  prize_pool_credits int not null default 5000 check (prize_pool_credits >= 0),
  prize_1st_credits int not null default 3000,
  prize_2nd_credits int not null default 1250,
  prize_3rd_credits int not null default 750,
  status text not null default 'open' check (status in ('upcoming', 'open', 'judging', 'finished')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  cover_media_url text,
  cover_media_type text not null default 'video' check (cover_media_type in ('video', 'image')),
  video_length_label text not null default '15-60 S',
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.sunday_contest_entries (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references public.sunday_contests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  creator_name text not null,
  creator_handle text,
  title text not null,
  caption text,
  media_url text not null,
  media_source text not null default 'upload' check (media_source in ('upload', 'link')),
  thumbnail_url text,
  tools_used text,
  entry_fee_paid int not null default 500,
  votes_count int not null default 0 check (votes_count >= 0),
  winner_rank int check (winner_rank in (1, 2, 3)),
  credits_awarded int not null default 0,
  created_at timestamptz not null default now(),
  unique (contest_id, user_id)
);

create index if not exists idx_sunday_contest_entries_contest
  on public.sunday_contest_entries (contest_id, votes_count desc, created_at desc);

create table if not exists public.sunday_contest_votes (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.sunday_contest_entries(id) on delete cascade,
  contest_id uuid not null references public.sunday_contests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (entry_id, user_id)
);

create index if not exists idx_sunday_contest_votes_user
  on public.sunday_contest_votes (user_id, contest_id);

alter table public.sunday_contests enable row level security;
alter table public.sunday_contest_entries enable row level security;
alter table public.sunday_contest_votes enable row level security;

drop policy if exists "Public read sunday contests" on public.sunday_contests;
create policy "Public read sunday contests"
  on public.sunday_contests for select to anon, authenticated using (true);

drop policy if exists "Public read sunday contest entries" on public.sunday_contest_entries;
create policy "Public read sunday contest entries"
  on public.sunday_contest_entries for select to anon, authenticated using (true);

drop policy if exists "Own sunday contest votes" on public.sunday_contest_votes;
create policy "Own sunday contest votes"
  on public.sunday_contest_votes for select to authenticated using (user_id = auth.uid());

revoke insert, update, delete, truncate on public.sunday_contests, public.sunday_contest_entries, public.sunday_contest_votes from anon, authenticated;

-- Atomic entry seat reservation: checks balance, deducts 500 credits, logs wallet_transactions, creates entry.
create or replace function public.sunday_contest_submit_entry(
  p_user uuid,
  p_contest_id uuid,
  p_title text,
  p_caption text,
  p_media_url text,
  p_media_source text default 'upload',
  p_tools_used text default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contest public.sunday_contests%rowtype;
  v_user record;
  v_entry_id uuid;
  v_new_balance numeric;
  v_creator_name text;
  v_creator_handle text;
begin
  select * into v_contest from public.sunday_contests where id = p_contest_id for share;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Contest not found.');
  end if;

  if v_contest.status <> 'open' then
    return jsonb_build_object('ok', false, 'error', 'This contest is not currently accepting submissions.');
  end if;

  if now() > v_contest.ends_at then
    return jsonb_build_object('ok', false, 'error', 'Submission window has closed for this Sunday.');
  end if;

  if exists (
    select 1 from public.sunday_contest_entries
     where contest_id = p_contest_id and user_id = p_user
  ) then
    return jsonb_build_object('ok', false, 'error', 'You already reserved a seat and submitted a Reel for this week.');
  end if;

  select id, full_name, username, coalesce(wallet_balance, 0) as wallet_balance
    into v_user
    from public.users
   where id = p_user
   for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Your Celoris wallet is not set up yet.');
  end if;

  if v_user.wallet_balance < v_contest.entry_fee_credits then
    return jsonb_build_object(
      'ok', false,
      'error', 'Insufficient credits. You need ' || v_contest.entry_fee_credits || ' credits to reserve a seat (you have ' || floor(v_user.wallet_balance) || ').',
      'requiredCredits', v_contest.entry_fee_credits,
      'walletBalance', v_user.wallet_balance
    );
  end if;

  update public.users
     set wallet_balance = coalesce(wallet_balance, 0) - v_contest.entry_fee_credits
   where id = p_user
   returning wallet_balance into v_new_balance;

  if v_contest.entry_fee_credits > 0 then
    insert into public.wallet_transactions (user_id, amount, type, description)
    values (
      p_user,
      v_contest.entry_fee_credits,
      'debit',
      'Sunday Contest seat: ' || v_contest.code || ' — ' || v_contest.title
    );
  end if;

  v_creator_name := coalesce(nullif(trim(v_user.full_name), ''), nullif(trim(v_user.username), ''), 'Celoris Creator');
  v_creator_handle := nullif(trim(v_user.username), '');

  insert into public.sunday_contest_entries (
    contest_id,
    user_id,
    creator_name,
    creator_handle,
    title,
    caption,
    media_url,
    media_source,
    tools_used,
    entry_fee_paid
  ) values (
    p_contest_id,
    p_user,
    v_creator_name,
    v_creator_handle,
    trim(p_title),
    nullif(trim(coalesce(p_caption, '')), ''),
    trim(p_media_url),
    case when p_media_source = 'link' then 'link' else 'upload' end,
    nullif(trim(coalesce(p_tools_used, '')), ''),
    v_contest.entry_fee_credits
  )
  returning id into v_entry_id;

  return jsonb_build_object(
    'ok', true,
    'entryId', v_entry_id,
    'walletBalance', v_new_balance,
    'feePaid', v_contest.entry_fee_credits
  );
end;
$$;

-- Atomic vote toggle (1 vote per member per Reel)
create or replace function public.sunday_contest_toggle_vote(
  p_user uuid,
  p_entry_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_entry public.sunday_contest_entries%rowtype;
  v_voted boolean;
  v_new_count int;
begin
  select * into v_entry from public.sunday_contest_entries where id = p_entry_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Submission not found.');
  end if;

  if exists (
    select 1 from public.sunday_contest_votes where entry_id = p_entry_id and user_id = p_user
  ) then
    delete from public.sunday_contest_votes where entry_id = p_entry_id and user_id = p_user;
    update public.sunday_contest_entries
       set votes_count = greatest(votes_count - 1, 0)
     where id = p_entry_id
     returning votes_count into v_new_count;
    v_voted := false;
  else
    insert into public.sunday_contest_votes (entry_id, contest_id, user_id)
    values (p_entry_id, v_entry.contest_id, p_user);
    update public.sunday_contest_entries
       set votes_count = votes_count + 1
     where id = p_entry_id
     returning votes_count into v_new_count;
    v_voted := true;
  end if;

  return jsonb_build_object('ok', true, 'voted', v_voted, 'votesCount', v_new_count);
end;
$$;

revoke all on function public.sunday_contest_submit_entry(uuid, uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.sunday_contest_submit_entry(uuid, uuid, text, text, text, text, text) to service_role;

revoke all on function public.sunday_contest_toggle_vote(uuid, uuid) from public, anon, authenticated;
grant execute on function public.sunday_contest_toggle_vote(uuid, uuid) to service_role;

-- Seed Week 1 (Live) + Upcoming Sunday Challenges
insert into public.sunday_contests (
  slug, code, title, theme, description,
  entry_fee_credits, prize_pool_credits, prize_1st_credits, prize_2nd_credits, prize_3rd_credits,
  status, starts_at, ends_at, cover_media_url, cover_media_type, video_length_label, is_featured
)
values
(
  'src-01-cinematic-ai-commercial',
  'SRC#01',
  'Cinematic AI Brand Reel',
  '15-60s Spec Commercial or Visual Story',
  'Direct a scroll-stopping vertical Reel (15-60s) using AI video, motion graphics, or creative editing. Judged 50% on community votes and 50% on Celoris Jury craft score. Top 3 creators win 5,000 non-withdrawable Celoris credits.',
  500, 5000, 3000, 1250, 750,
  'open',
  now() - interval '1 day',
  now() + interval '7 days',
  '/api/social/media/promptbox_clip17.mp4',
  'video',
  '15-60 S',
  true
),
(
  'src-02-impossible-transitions',
  'SRC#02',
  'Impossible World Transitions',
  'Portal Cuts & Seamless Morphs',
  'Turn an everyday doorway, mirror, or camera whip-pan into a seamless portal to another world. Best pacing, sound design, and visual continuity takes the Top 3 credit rewards.',
  500, 5000, 3000, 1250, 750,
  'upcoming',
  now() + interval '7 days',
  now() + interval '14 days',
  '/api/social/media/promptbox_clip14.mp4',
  'video',
  '15-45 S',
  false
),
(
  'src-03-miniature-character-short',
  'SRC#03',
  '60-Second Character Micro-Film',
  'Original Animated or AI Character',
  'Introduce a memorable character with a beginning, twist, and emotional payoff in under 60 seconds. Pure storytelling and visual polish.',
  500, 5000, 3000, 1250, 750,
  'upcoming',
  now() + interval '14 days',
  now() + interval '21 days',
  '/api/social/media/promptbox_clip15.mp4',
  'video',
  '20-60 S',
  false
)
on conflict (slug) do nothing;
