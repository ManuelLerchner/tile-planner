-- Admins can read every project but change only their own.

-- Row level security without a policy: the API can neither read nor change this
-- table, so admins are only added in the SQL editor.
create table admins (
    user_id uuid primary key references auth.users (id) on delete cascade
);

alter table admins enable row level security;

-- Runs as its owner, because callers cannot read the table themselves.
create function is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select exists (select 1 from public.admins where user_id = auth.uid())
  $$;

create policy "admins can read all projects"
  on projects for select to authenticated
  using ((select is_admin()));

create policy "admins can read all drawings"
  on drawings for select to authenticated
  using ((select is_admin()));

-- auth.users is not reachable through the API; this returns the few columns the
-- admin page shows, and nothing to anybody else.
create function admin_users() returns table (
    id uuid,
    email text,
    full_name text,
    created_at timestamptz,
    last_sign_in_at timestamptz,
    project_count bigint
  )
  language sql stable security definer set search_path = ''
  as $$
    select
      u.id,
      u.email::text,
      u.raw_user_meta_data ->> 'full_name',
      u.created_at,
      u.last_sign_in_at,
      (select count(*) from public.projects p where p.user_id = u.id)
    from auth.users u
    where public.is_admin()
    order by u.last_sign_in_at desc nulls last
  $$;

revoke execute on function is_admin(), admin_users() from public, anon;
grant execute on function is_admin(), admin_users() to authenticated;
