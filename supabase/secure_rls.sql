-- SECURITY FIX. Run once in Supabase > SQL Editor (after invoices.sql). Safe to run more than once.
--
-- Problems this fixes:
--  1. Anyone with the public (anon) key, which every visitor's browser has, could READ
--     bookings (customer phone numbers) and contact form messages.
--  2. Every logged-in account had full access, and Supabase sign-ups are open, so anyone
--     could create an account and read or change all bookings, invoices and payments.
--
-- After this:
--  * Only emails listed in admin_users can use the admin data.
--  * Website visitors can only SUBMIT the booking and contact forms, and read published posts.
--  * Customer / driver links keep working (they use secure token functions).
--
-- Also do this in the dashboard: Authentication > Sign In / Providers >
-- turn OFF "Allow new users to sign up".

-- ---------- Admin list ----------
create table if not exists admin_users (
    email text primary key,
    created_at timestamptz not null default now()
);
alter table admin_users enable row level security;
-- No policies on admin_users: nobody can read or change it through the API.
-- Manage it here in the SQL Editor.

-- Everyone who has an account today becomes an admin.
-- CHECK THE LIST THIS PRINTS at the end and delete anyone you do not know:
--   delete from admin_users where email = 'someone@example.com';
--   delete from auth.users where email = 'someone@example.com';
insert into admin_users (email)
select lower(email) from auth.users where email is not null
on conflict do nothing;

create or replace function is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1 from admin_users where email = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;
revoke all on function is_admin() from public;
grant execute on function is_admin() to anon, authenticated;

-- ---------- Drop every existing policy on these tables ----------
do $$
declare p record;
begin
    for p in select policyname, tablename from pg_policies
             where schemaname = 'public'
               and tablename in ('bookings', 'contact_submissions', 'posts', 'drivers', 'companies', 'invoices', 'payments')
    loop
        execute format('drop policy %I on public.%I', p.policyname, p.tablename);
    end loop;
end $$;

alter table bookings enable row level security;
alter table contact_submissions enable row level security;
alter table posts enable row level security;
alter table drivers enable row level security;
alter table companies enable row level security;
alter table invoices enable row level security;
alter table payments enable row level security;

-- ---------- Admins: full access ----------
create policy "Admins manage bookings" on bookings for all to authenticated using (is_admin()) with check (is_admin());
create policy "Admins manage contact_submissions" on contact_submissions for all to authenticated using (is_admin()) with check (is_admin());
create policy "Admins manage posts" on posts for all to authenticated using (is_admin()) with check (is_admin());
create policy "Admins manage drivers" on drivers for all to authenticated using (is_admin()) with check (is_admin());
create policy "Admins manage companies" on companies for all to authenticated using (is_admin()) with check (is_admin());
create policy "Admins manage invoices" on invoices for all to authenticated using (is_admin()) with check (is_admin());
create policy "Admins manage payments" on payments for all to authenticated using (is_admin()) with check (is_admin());

-- ---------- Website visitors ----------
create policy "Visitors can submit bookings" on bookings for insert to anon, authenticated with check (true);
create policy "Visitors can submit contact messages" on contact_submissions for insert to anon, authenticated with check (true);
create policy "Anyone can read published posts" on posts for select to anon, authenticated using (coalesce(published, true));

notify pgrst, 'reload schema';

-- Your admin list (delete anyone you do not recognise, see above):
select email, created_at from admin_users order by created_at;
