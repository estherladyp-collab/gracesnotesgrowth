-- Grace Notes schema. Run once in Supabase: SQL Editor → New query → paste → Run.
-- Security model: Row Level Security is ENABLED with NO policies, so the public anon key can read/write nothing.
-- Only the server (service-role key, never exposed to the browser) can access these tables.

create table if not exists leads (
  id uuid primary key,
  email text not null unique,
  first_name text,
  primary_temperament text not null,
  secondary_temperament text,
  result_kind text not null,
  score_boss int not null, score_vibe int not null, score_deep int not null, score_chill int not null,
  quiz_completed_at timestamptz not null,
  marketing_consent boolean not null default false,
  consent_text text,
  consent_at timestamptz,
  doi_status text not null default 'none' check (doi_status in ('none','pending','confirmed')),
  doi_confirmed_at timestamptz,
  email_verified boolean not null default false,
  unsubscribed_at timestamptz,
  session_id text,
  utm_source text, utm_medium text, utm_campaign text, utm_content text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key,
  token text not null unique,            -- unguessable link secret (192 bits)
  lead_id uuid not null references leads(id) on delete cascade,
  primary_temperament text not null,
  secondary_temperament text,
  result_kind text not null,
  score_boss int not null, score_vibe int not null, score_deep int not null, score_chill int not null,
  leading text not null,
  secondaries text not null default '',
  report_version text not null,
  created_at timestamptz not null default now()
);

create table if not exists quiz_responses (
  id uuid primary key,
  lead_id uuid not null references leads(id) on delete cascade,
  report_id uuid not null references reports(id) on delete cascade,
  question_id int not null,
  selected_answer text not null check (selected_answer in ('A','B','C','D')),
  category text not null,
  score int not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists email_events (
  id uuid primary key,
  lead_id uuid not null references leads(id) on delete cascade,
  email_type text not null,
  status text not null,                  -- sent | failed | skipped | clicked
  provider text,
  provider_message_id text,
  error text,
  created_at timestamptz not null default now()
);

create table if not exists consent_log (
  id uuid primary key,
  lead_id uuid not null references leads(id) on delete cascade,
  type text not null,                    -- marketing_opt_in_requested | doi_confirmed | unsubscribed
  text text,                             -- exact consent wording shown at the time
  created_at timestamptz not null default now()
);

-- Anonymous funnel analytics (only recorded after the visitor accepted analytics cookies/storage).
create table if not exists events (
  id uuid primary key,
  name text not null,
  session_id text,
  props text,
  created_at timestamptz not null default now()
);

create index if not exists events_name_idx on events (name, created_at);
create index if not exists email_events_lead_idx on email_events (lead_id, email_type);
create index if not exists quiz_responses_lead_idx on quiz_responses (lead_id);

alter table leads enable row level security;
alter table reports enable row level security;
alter table quiz_responses enable row level security;
alter table email_events enable row level security;
alter table consent_log enable row level security;
alter table events enable row level security;
-- (No policies on purpose. The anon key gets zero access.)
