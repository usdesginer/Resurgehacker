-- ResurgeHacker Database Schema & Row Level Security (Supabase / PostgreSQL)
-- Run this in your Supabase SQL Editor before running seed.sql.

create extension if not exists "pgcrypto";

-- 1. Users table (mirrors auth.users with marketplace role)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('admin', 'expert', 'customer')),
  created_at timestamptz not null default now()
);

-- Helper functions (created after public.users; SECURITY DEFINER avoids RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.users
  where id = auth.uid();
$$;

revoke all on function public.current_user_role() from public;
grant execute on function public.current_user_role() to authenticated;

-- 2. Categories table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text not null,
  scope_notes text not null default '',
  image text,
  icon_name text not null default 'shield',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Experts table
create table if not exists public.experts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.users(id) on delete set null,
  slug text unique not null,
  full_name text not null,
  email text unique not null,
  profile_image text,
  job_title text not null,
  short_description text not null,
  biography text not null,
  skills text[] not null default '{}',
  certifications text[] not null default '{}',
  experience_years integer not null default 5,
  experience_summary text not null default '',
  location text not null default 'Remote / Global',
  response_time text not null default '< 24h',
  rating numeric(3,2) not null default 0.00,
  review_count integer not null default 0,
  verified boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Expert <-> Categories join table
create table if not exists public.expert_categories (
  expert_id uuid not null references public.experts(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (expert_id, category_id)
);

-- 5. Reviews table
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references public.experts(id) on delete cascade,
  customer_id uuid references public.users(id) on delete set null,
  customer_name text not null,
  service_category text not null default '',
  rating integer not null check (rating >= 1 and rating <= 5),
  review text not null,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 6. Quote Requests table
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  expert_id uuid references public.experts(id) on delete set null,
  service_category text not null,
  description text not null,
  budget_range text not null default 'Not sure yet',
  authorization_confirmed boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

-- 7. Contact Enquiries & FAQ Content (for administrative management)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  company text default '',
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.faq_items (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Platform branding & customizable image assets
create table if not exists public.platform_settings (
  id text primary key default 'default',
  logo_url text,
  hero_image_url text not null default '/images/hero-cybersecurity.jpg',
  trust_image_url text not null default '/images/trust-server-room.jpg',
  directory_banner_url text not null default '/images/directory-banner.jpg',
  updated_at timestamptz not null default now()
);

-- Keep expert rating and review_count synchronized with approved reviews
create or replace function public.sync_expert_rating()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_expert_id uuid;
begin
  target_expert_id := coalesce(new.expert_id, old.expert_id);
  update public.experts
  set
    rating = coalesce((
      select round(avg(r.rating)::numeric, 2)
      from public.reviews r
      where r.expert_id = target_expert_id and r.moderation_status = 'approved'
    ), 0.00),
    review_count = (
      select count(*)::integer
      from public.reviews r
      where r.expert_id = target_expert_id and r.moderation_status = 'approved'
    )
  where id = target_expert_id;
  return null;
end;
$$;

drop trigger if exists trg_sync_expert_rating on public.reviews;
create trigger trg_sync_expert_rating
after insert or update or delete on public.reviews
for each row execute function public.sync_expert_rating();

-- Prevent experts from modifying their own verification status or featured flag
create or replace function public.prevent_expert_self_verify()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_admin() then
    new.verified := old.verified;
    new.featured := old.featured;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_expert_self_verify on public.experts;
create trigger trg_prevent_expert_self_verify
before update on public.experts
for each row execute function public.prevent_expert_self_verify();

-- Enable Row Level Security
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.experts enable row level security;
alter table public.expert_categories enable row level security;
alter table public.reviews enable row level security;
alter table public.quote_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.faq_items enable row level security;
alter table public.platform_settings enable row level security;

-- Users policies
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id or public.is_admin());
create policy "Users can update own name" on public.users
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = public.current_user_role());
create policy "Admins manage all users" on public.users
  for all using (public.is_admin());

-- Categories policies (public read, admin write)
create policy "Public can read categories" on public.categories
  for select using (true);
create policy "Admins manage categories" on public.categories
  for all using (public.is_admin());

-- Experts policies (public read verified experts; experts edit own bio/skills; admins manage all)
create policy "Public can read verified experts" on public.experts
  for select using (verified = true or auth.uid() = user_id or public.is_admin());
create policy "Experts can update own profile" on public.experts
  for update using (auth.uid() = user_id);
create policy "Admins manage all experts" on public.experts
  for all using (public.is_admin());

-- Expert categories policies
create policy "Public can read expert categories" on public.expert_categories
  for select using (true);
create policy "Admins manage expert categories" on public.expert_categories
  for all using (public.is_admin());

-- Reviews policies (public reads approved; authenticated customers submit; admins moderate)
create policy "Public reads approved reviews" on public.reviews
  for select using (moderation_status = 'approved' or auth.uid() = customer_id or public.is_admin());
create policy "Visitors submit pending reviews" on public.reviews
  for insert with check (moderation_status = 'pending');
create policy "Admins moderate reviews" on public.reviews
  for all using (public.is_admin());

-- Quote requests policies (private: customer sees own, assigned expert sees assigned, admin sees all)
create policy "Submit quote requests" on public.quote_requests
  for insert with check (true);
create policy "Customers view own quotes" on public.quote_requests
  for select using (
    auth.uid() = customer_id
    or exists (
      select 1 from public.experts e
      where e.id = quote_requests.expert_id and e.user_id = auth.uid()
    )
    or public.is_admin()
  );
create policy "Admins manage all quote requests" on public.quote_requests
  for all using (public.is_admin());

-- Contact & FAQ policies
create policy "Anyone can send contact message" on public.contact_messages
  for insert with check (true);
create policy "Admins read contact messages" on public.contact_messages
  for select using (public.is_admin());
create policy "Public reads published faqs" on public.faq_items
  for select using (published = true or public.is_admin());
create policy "Admins manage faqs" on public.faq_items
  for all using (public.is_admin());

-- Platform settings policies
create policy "Public reads platform settings" on public.platform_settings
  for select using (true);
create policy "Admins manage platform settings" on public.platform_settings
  for all using (public.is_admin());

-- Storage bucket for platform branding & uploaded assets
insert into storage.buckets (id, name, public)
values ('platform-assets', 'platform-assets', true)
on conflict (id) do nothing;

create policy "Public reads platform assets" on storage.objects
  for select using (bucket_id = 'platform-assets');
create policy "Admins upload platform assets" on storage.objects
  for insert with check (bucket_id = 'platform-assets' and public.is_admin());
create policy "Admins update platform assets" on storage.objects
  for update using (bucket_id = 'platform-assets' and public.is_admin());
create policy "Admins delete platform assets" on storage.objects
  for delete using (bucket_id = 'platform-assets' and public.is_admin());

-- Enable Supabase Realtime broadcasts for live updates
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'categories',
    'experts',
    'expert_categories',
    'reviews',
    'quote_requests',
    'contact_messages',
    'faq_items',
    'platform_settings'
  ] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end;
$$;
