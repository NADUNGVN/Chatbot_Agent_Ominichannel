create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table public.facebook_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  page_id text not null,
  page_name text,
  page_access_token_ciphertext text not null,
  app_secret_ciphertext text not null,
  verify_token_ciphertext text not null,
  graph_api_version text not null default 'v25.0',
  status text not null default 'draft' check (status in ('draft', 'connected', 'error')),
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, page_id)
);

create table public.google_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  google_account_email text,
  scopes text[] not null default '{}',
  access_token_ciphertext text,
  refresh_token_ciphertext text,
  expires_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'connected', 'expired', 'error')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inventory_sources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  google_connection_id uuid references public.google_connections(id) on delete set null,
  provider text not null default 'google_sheets' check (provider in ('google_sheets')),
  spreadsheet_id text not null,
  sheet_name text,
  range_a1 text,
  template_version text not null default 'inventory-template-v1',
  status text not null default 'draft' check (status in ('draft', 'ready', 'syncing', 'error')),
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  source_id uuid not null references public.inventory_sources(id) on delete cascade,
  sku text not null,
  name text not null,
  category text,
  price numeric(14, 2),
  currency text not null default 'VND',
  stock numeric(14, 2),
  description text,
  image_url text,
  source_row_index integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source_id, sku)
);

create table public.sync_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  source_id uuid references public.inventory_sources(id) on delete set null,
  status text not null check (status in ('running', 'success', 'error')),
  rows_seen integer not null default 0,
  rows_upserted integer not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger workspaces_set_updated_at
before update on public.workspaces
for each row execute function public.set_updated_at();

create trigger facebook_connections_set_updated_at
before update on public.facebook_connections
for each row execute function public.set_updated_at();

create trigger google_connections_set_updated_at
before update on public.google_connections
for each row execute function public.set_updated_at();

create trigger inventory_sources_set_updated_at
before update on public.inventory_sources
for each row execute function public.set_updated_at();

create trigger inventory_items_set_updated_at
before update on public.inventory_items
for each row execute function public.set_updated_at();

create or replace function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace_id
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.has_workspace_role(target_workspace_id uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace_id
      and wm.user_id = auth.uid()
      and wm.role = any(allowed_roles)
  );
$$;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.facebook_connections enable row level security;
alter table public.google_connections enable row level security;
alter table public.inventory_sources enable row level security;
alter table public.inventory_items enable row level security;
alter table public.sync_runs enable row level security;

create policy "profiles_select_self"
on public.profiles for select
using (id = auth.uid());

create policy "profiles_insert_self"
on public.profiles for insert
with check (id = auth.uid());

create policy "profiles_update_self"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

create policy "workspaces_select_member"
on public.workspaces for select
using (public.is_workspace_member(id) or owner_id = auth.uid());

create policy "workspaces_insert_owner"
on public.workspaces for insert
with check (owner_id = auth.uid());

create policy "workspaces_update_admin"
on public.workspaces for update
using (public.has_workspace_role(id, array['owner', 'admin']))
with check (public.has_workspace_role(id, array['owner', 'admin']));

create policy "workspace_members_select_member"
on public.workspace_members for select
using (public.is_workspace_member(workspace_id) or user_id = auth.uid());

create policy "workspace_members_insert_owner_bootstrap"
on public.workspace_members for insert
with check (
  user_id = auth.uid()
  and role = 'owner'
  and exists (
    select 1
    from public.workspaces w
    where w.id = workspace_id
      and w.owner_id = auth.uid()
  )
);

create policy "workspace_members_update_owner"
on public.workspace_members for update
using (public.has_workspace_role(workspace_id, array['owner']))
with check (public.has_workspace_role(workspace_id, array['owner']));

create policy "facebook_connections_member_access"
on public.facebook_connections for all
using (public.is_workspace_member(workspace_id))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']));

create policy "google_connections_member_access"
on public.google_connections for all
using (public.is_workspace_member(workspace_id))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']));

create policy "inventory_sources_member_access"
on public.inventory_sources for all
using (public.is_workspace_member(workspace_id))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']));

create policy "inventory_items_member_access"
on public.inventory_items for all
using (public.is_workspace_member(workspace_id))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']));

create policy "sync_runs_member_access"
on public.sync_runs for all
using (public.is_workspace_member(workspace_id))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']));
