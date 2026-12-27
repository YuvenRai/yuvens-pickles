create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('visit', 'cart_add')),
  session_id text not null,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_event_type_idx
  on public.analytics_events (event_type);

alter table public.analytics_events enable row level security;

create table if not exists public.error_reports (
  id text primary key,
  session_id text not null,
  context text not null,
  message text not null,
  stack text not null default '',
  url text not null default '',
  user_agent text not null default '',
  timestamp timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists error_reports_created_at_idx
  on public.error_reports (created_at desc);

alter table public.error_reports enable row level security;

create table if not exists public.messages (
  id text primary key,
  session_id text not null,
  recipient_session_id text,
  sender text not null check (sender in ('customer', 'owner')),
  text text not null,
  timestamp timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.messages
  add column if not exists recipient_session_id text;

create index if not exists messages_session_timestamp_idx
  on public.messages (session_id, timestamp);

alter table public.messages enable row level security;

create table if not exists public.notifications (
  id text primary key,
  recipient text not null check (recipient in ('owner', 'customer')),
  session_id text,
  type text not null,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_recipient_created_at_idx
  on public.notifications (recipient, created_at desc);

create index if not exists notifications_session_created_at_idx
  on public.notifications (session_id, created_at desc);

alter table public.notifications enable row level security;

create table if not exists public.cart_sessions (
  session_id text primary key,
  items jsonb not null default '{}'::jsonb,
  applied_coupons jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.cart_sessions enable row level security;

create table if not exists public.coupons (
  code text primary key,
  percent integer not null check (percent between 1 and 99),
  remaining integer not null check (remaining >= 0),
  created_at timestamptz not null default now()
);

alter table public.coupons enable row level security;

create table if not exists public.site_settings (
  id text primary key default 'main',
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

grant all privileges on table public.site_settings to service_role;

insert into public.site_settings (id, settings)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

create table if not exists public.blocked_sessions (
  session_id text primary key,
  reason text not null default '',
  blocked_at timestamptz not null default now(),
  blocked_until timestamptz
);

alter table public.blocked_sessions enable row level security;

grant all privileges on table public.blocked_sessions to service_role;
