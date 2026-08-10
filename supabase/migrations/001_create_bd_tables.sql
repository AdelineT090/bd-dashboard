create table if not exists practice_areas (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  created_at    timestamptz not null default now()
);

create table if not exists bd_accounts (
  id                uuid primary key default gen_random_uuid(),
  company_name      text not null,
  contact_name      text,
  contact_title     text,
  practice_area_id  uuid references practice_areas(id) on delete set null,
  status            text not null default 'not_contacted'
                     check (status in (
                       'not_contacted', 'contacted',
                       'follow_up_1', 'follow_up_2', 'follow_up_3', 'ghosted',
                       'meeting_scheduled', 'meeting_held',
                       'opportunity', 'closed'
                     )),
  source            text not null default 'manual'
                     check (source in ('manual', 'recommended')),
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists bd_activities (
  id                  uuid primary key default gen_random_uuid(),
  account_id          uuid not null references bd_accounts(id) on delete cascade,
  channel             text not null
                       check (channel in ('email', 'linkedin', 'call', 'meeting', 'other')),
  activity_date       date not null default current_date,
  summary             text,
  next_follow_up_date date,
  created_at          timestamptz not null default now()
);

create table if not exists research_topics (
  id            uuid primary key default gen_random_uuid(),
  topic         text not null,
  created_at    timestamptz not null default now()
);

create table if not exists recommended_opportunities (
  id                uuid primary key default gen_random_uuid(),
  company_name      text not null,
  practice_area_id  uuid references practice_areas(id) on delete set null,
  topic_id          uuid references research_topics(id) on delete set null,
  reasoning         text,
  source_url        text,
  discovered_at     timestamptz not null default now(),
  status            text not null default 'new'
                     check (status in ('new', 'dismissed', 'added'))
);

create index if not exists bd_accounts_practice_area_id_idx on bd_accounts(practice_area_id);
create index if not exists bd_accounts_status_idx on bd_accounts(status);
create index if not exists bd_activities_account_id_idx on bd_activities(account_id);
create index if not exists bd_activities_next_follow_up_date_idx on bd_activities(next_follow_up_date);
create index if not exists recommended_opportunities_status_idx on recommended_opportunities(status);
