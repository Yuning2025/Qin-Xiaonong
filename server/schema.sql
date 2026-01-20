create table if not exists public.chat_sessions (
  id text primary key,
  email text not null,
  title text not null,
  messages jsonb not null,
  timestamp bigint not null,
  created_at timestamptz default now()
);

create index if not exists chat_sessions_email_idx
  on public.chat_sessions (email);

create table if not exists public.diagnoses (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  disease_name text not null,
  confidence numeric,
  symptoms jsonb,
  recommendations jsonb,
  prevention jsonb,
  created_at timestamptz default now()
);

create index if not exists diagnoses_email_idx
  on public.diagnoses (email);

create table if not exists public.users (
  email text primary key,
  name text not null,
  password_hash text not null,
  created_at timestamptz default now()
);

create table if not exists public.ai_usage (
  email text not null,
  usage_date date not null,
  count int not null default 0,
  created_at timestamptz default now(),
  primary key (email, usage_date)
);
