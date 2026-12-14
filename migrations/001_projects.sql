create table if not exists projects (
  id text primary key,
  owner text not null,
  title text not null,
  spec jsonb not null,
  composition_html text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_owner_idx on projects (owner, updated_at desc);

create table if not exists project_revisions (
  project_id text not null references projects (id) on delete cascade,
  revision integer not null,
  spec jsonb not null,
  composition_html text not null default '',
  created_at timestamptz not null default now(),
  primary key (project_id, revision)
);
