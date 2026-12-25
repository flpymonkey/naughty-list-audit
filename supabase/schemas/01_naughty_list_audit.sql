-- Declarative schema mirror of Supabase migration: create_naughty_list_audit_tables
create schema if not exists app_internal;

create table if not exists public.audit_entries (
  id uuid primary key default gen_random_uuid(),
  room_code text not null default 'XMAS26'
    check (room_code ~ '^[A-Z0-9_-]{2,16}$'),
  display_name text not null
    check (char_length(trim(display_name)) between 1 and 28),
  avatar_emoji text not null default '🎅'
    check (char_length(avatar_emoji) between 1 and 8),
  base_score integer not null
    check (base_score between 0 and 100),
  vouch_count integer not null default 0
    check (vouch_count >= 0),
  snitch_count integer not null default 0
    check (snitch_count >= 0),
  verdict_key text not null
    check (verdict_key in ('angel', 'chaotic-elf', 'hr-reindeer', 'coal-mine')),
  verdict_title text not null
    check (char_length(trim(verdict_title)) between 1 and 48),
  worst_offense text not null default ''
    check (char_length(worst_offense) <= 90),
  confession text not null default ''
    check (char_length(confession) <= 160),
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_entries_room_created
  on public.audit_entries (room_code, created_at desc);

create table if not exists public.audit_votes (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.audit_entries (id) on delete cascade,
  voter_token text not null
    check (char_length(voter_token) between 8 and 64),
  vote_type text not null
    check (vote_type in ('vouch', 'snitch')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entry_id, voter_token)
);

create index if not exists idx_audit_votes_entry_id
  on public.audit_votes (entry_id);
