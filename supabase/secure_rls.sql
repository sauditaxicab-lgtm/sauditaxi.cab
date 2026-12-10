-- SECURITY FIX. Run once in Supabase > SQL Editor. Safe to run more than once.
--
-- Problem: anyone with the public (anon) key, which every website visitor's browser
-- has, could READ bookings (customer phone numbers) and contact form messages.
-- Fix: visitors may only INSERT (submit the booking / contact forms);
-- only logged-in admins can read, change or delete.

alter table bookings enable row level security;
alter table contact_submissions enable row level security;

-- Remove every existing policy on these two tables (including ones made in the dashboard).
do $$
declare p record;
begin
    for p in select policyname, tablename from pg_policies
             where schemaname = 'public' and tablename in ('bookings', 'contact_submissions')
    loop
        execute format('drop policy %I on public.%I', p.policyname, p.tablename);
    end loop;
end $$;

-- Admin (logged in): full access.
create policy "Admin full access to bookings" on bookings
    for all to authenticated using (true) with check (true);
create policy "Admin full access to contact_submissions" on contact_submissions
    for all to authenticated using (true) with check (true);

-- Website visitors: may submit forms only, never read.
create policy "Visitors can submit bookings" on bookings
    for insert to anon with check (true);
create policy "Visitors can submit contact messages" on contact_submissions
    for insert to anon with check (true);

notify pgrst, 'reload schema';
