-- AB Consulting CMS foundation for Supabase.
-- Apply with the Supabase SQL editor or `supabase db push` after linking a project.

create extension if not exists pgcrypto;

create table if not exists public.cms_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.cms_admins enable row level security;
drop policy if exists "Admins can read their own CMS access" on public.cms_admins;
create policy "Admins can read their own CMS access"
  on public.cms_admins for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.is_cms_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.cms_admins a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_cms_admin() from public;
grant execute on function public.is_cms_admin() to anon, authenticated;

create table if not exists public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  summary text not null default '',
  body_markdown text not null default '',
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.cms_publications (
  id uuid primary key default gen_random_uuid(),
  publication text not null check (publication in ('clear-signal', 'beyond-the-model')),
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  dek text not null default '',
  body_markdown text not null default '',
  issue text,
  published_on date,
  reading_minutes integer check (reading_minutes is null or reading_minutes > 0),
  tags text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  unique (publication, slug)
);

create table if not exists public.cms_indicators (
  key text primary key check (key ~ '^[a-z0-9-]+$'),
  label text not null,
  value text not null,
  as_of text not null default '',
  direction text not null default 'flat' check (direction in ('up', 'down', 'flat')),
  good_direction text not null default 'up' check (good_direction in ('up', 'down', 'flat')),
  labels jsonb not null default '[]'::jsonb check (jsonb_typeof(labels) = 'array'),
  series jsonb not null default '[]'::jsonb check (jsonb_typeof(series) = 'array'),
  source text not null default '',
  note text not null default '',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create or replace function public.set_cms_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  if new.status = 'published' and old.status is distinct from 'published' then
    new.published_at = coalesce(new.published_at, now());
  elsif new.status <> 'published' then
    new.published_at = null;
  end if;
  return new;
end;
$$;

drop trigger if exists cms_pages_set_updated_at on public.cms_pages;
create trigger cms_pages_set_updated_at before update on public.cms_pages
  for each row execute function public.set_cms_updated_at();
drop trigger if exists cms_publications_set_updated_at on public.cms_publications;
create trigger cms_publications_set_updated_at before update on public.cms_publications
  for each row execute function public.set_cms_updated_at();

alter table public.cms_pages enable row level security;
alter table public.cms_publications enable row level security;
alter table public.cms_indicators enable row level security;

drop policy if exists "Published pages are public" on public.cms_pages;
create policy "Published pages are public" on public.cms_pages
  for select to anon, authenticated using (status = 'published');
drop policy if exists "CMS admins manage pages" on public.cms_pages;
create policy "CMS admins manage pages" on public.cms_pages
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

drop policy if exists "Published research is public" on public.cms_publications;
create policy "Published research is public" on public.cms_publications
  for select to anon, authenticated using (status = 'published');
drop policy if exists "CMS admins manage research" on public.cms_publications;
create policy "CMS admins manage research" on public.cms_publications
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

drop policy if exists "Indicators are public" on public.cms_indicators;
create policy "Indicators are public" on public.cms_indicators
  for select to anon, authenticated using (true);
drop policy if exists "CMS admins manage indicators" on public.cms_indicators;
create policy "CMS admins manage indicators" on public.cms_indicators
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

grant select on public.cms_pages, public.cms_publications, public.cms_indicators to anon, authenticated;
grant insert, update, delete on public.cms_pages, public.cms_publications, public.cms_indicators to authenticated;
grant select on public.cms_admins to authenticated;

-- Public read, CMS-admin-only uploads/edits. Create the bucket idempotently.
insert into storage.buckets (id, name, public)
values ('cms-media', 'cms-media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "CMS media is publicly readable" on storage.objects;
create policy "CMS media is publicly readable" on storage.objects
  for select to anon, authenticated using (bucket_id = 'cms-media');
drop policy if exists "CMS admins manage media" on storage.objects;
create policy "CMS admins manage media" on storage.objects
  for all to authenticated using (bucket_id = 'cms-media' and public.is_cms_admin())
  with check (bucket_id = 'cms-media' and public.is_cms_admin());

-- Provision the first administrator after creating their Supabase Auth user:
-- insert into public.cms_admins (user_id) values ('<auth-user-uuid>');

