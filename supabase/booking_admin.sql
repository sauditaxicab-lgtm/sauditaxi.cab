-- Run once in Supabase > SQL Editor. Safe to run more than once.
-- Turns each booking into a full job record: customer, trip, pricing,
-- driver, payment, documents and activity log.

create extension if not exists pgcrypto;

-- ---------- Booking fields ----------
alter table bookings add column if not exists booking_type text default 'passenger';
alter table bookings add column if not exists name text;
alter table bookings add column if not exists email text;
alter table bookings add column if not exists cc_emails text;
alter table bookings add column if not exists time text;
alter table bookings add column if not exists legs jsonb default '[]'::jsonb;
alter table bookings add column if not exists stops jsonb default '[]'::jsonb;
alter table bookings add column if not exists distance_km text;
alter table bookings add column if not exists duration text;
alter table bookings add column if not exists trip_type text default 'point_to_point';
alter table bookings add column if not exists end_date text;
alter table bookings add column if not exists flight_number text;
alter table bookings add column if not exists service_type text;
alter table bookings add column if not exists round_trip boolean default false;
alter table bookings add column if not exists return_date text;
alter table bookings add column if not exists return_time text;
alter table bookings add column if not exists nationality text;

alter table bookings add column if not exists quote_total numeric;
alter table bookings add column if not exists currency text default 'SAR';
alter table bookings add column if not exists add_vat boolean default false;
alter table bookings add column if not exists vehicle_options jsonb default '[]'::jsonb;
alter table bookings add column if not exists deposit_paid numeric default 0;
alter table bookings add column if not exists payment_status text default 'unpaid';
alter table bookings add column if not exists payment_method text default 'Cash to Driver';
alter table bookings add column if not exists trip_cost numeric;

alter table bookings add column if not exists driver_name text;
alter table bookings add column if not exists driver_phone text;
alter table bookings add column if not exists vehicle_plate text;
alter table bookings add column if not exists actual_vehicle text;
alter table bookings add column if not exists driver_arrived text;
alter table bookings add column if not exists trip_started text;
alter table bookings add column if not exists trip_completed text;

alter table bookings add column if not exists tags text;
alter table bookings add column if not exists notes text;
alter table bookings add column if not exists admin_notes text;
alter table bookings add column if not exists activity jsonb default '[]'::jsonb;
alter table bookings add column if not exists quote_response text;
alter table bookings add column if not exists updated_at timestamptz default now();

-- Secret link keys: one for the customer's documents, one for the driver's trip page.
alter table bookings add column if not exists token text default encode(gen_random_bytes(16), 'hex');
alter table bookings add column if not exists driver_token text default encode(gen_random_bytes(16), 'hex');
update bookings set token = encode(gen_random_bytes(16), 'hex') where token is null;
update bookings set driver_token = encode(gen_random_bytes(16), 'hex') where driver_token is null;
create unique index if not exists bookings_token_key on bookings (token);
create unique index if not exists bookings_driver_token_key on bookings (driver_token);

-- ---------- Drivers ----------
create table if not exists drivers (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    phone text,
    vehicle text,
    plate text,
    active boolean not null default true,
    created_at timestamptz not null default now()
);
alter table drivers enable row level security;
drop policy if exists "Admin full access to drivers" on drivers;
create policy "Admin full access to drivers" on drivers for all to authenticated using (true) with check (true);

-- ---------- Customer documents (quotation / invoice / receipt) ----------
-- Customers never read the bookings table. They only get the fields below
-- for the one booking whose secret token is in their link.
create or replace function get_booking_doc(p_token text)
returns json
language sql
security definer
set search_path = public
as $$
    select json_build_object(
        'id', id, 'token', token, 'created_at', created_at, 'status', status, 'booking_type', booking_type,
        'name', name, 'email', email, 'phone', phone,
        'pickup_location', pickup_location, 'destination', destination, 'legs', legs, 'stops', stops,
        'distance_km', distance_km, 'duration', duration, 'date', date, 'time', time,
        'trip_type', trip_type, 'end_date', end_date, 'flight_number', flight_number,
        'round_trip', round_trip, 'return_date', return_date, 'return_time', return_time,
        'vehicle', vehicle, 'vehicle_options', vehicle_options, 'passengers', passengers, 'luggage', luggage,
        'quote_total', quote_total, 'currency', currency, 'add_vat', add_vat,
        'deposit_paid', deposit_paid, 'payment_status', payment_status, 'payment_method', payment_method,
        'driver_name', driver_name, 'driver_phone', driver_phone, 'vehicle_plate', vehicle_plate,
        'notes', notes, 'quote_response', quote_response
    )
    from bookings where token = p_token limit 1;
$$;

-- Customer accepts the quote (optionally choosing one of the vehicle options).
create or replace function accept_booking_quote(p_token text, p_option int default null)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    v_opt jsonb;
    v_id bookings.id%type;
begin
    select id into v_id from bookings
     where token = p_token and coalesce(quote_response, '') <> 'accepted'
       and status not in ('cancelled', 'completed');
    if v_id is null then return false; end if;

    if p_option is not null then
        select vehicle_options -> p_option into v_opt from bookings where id = v_id;
    end if;

    update bookings set
        quote_response = 'accepted',
        status = case when status in ('pending', 'quoted') then 'accepted' else status end,
        vehicle = coalesce(v_opt ->> 'vehicle', vehicle),
        quote_total = coalesce((v_opt ->> 'price')::numeric, quote_total),
        updated_at = now(),
        activity = coalesce(activity, '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
            'at', now(), 'text', '✅ Customer accepted the quote' ||
            coalesce(' (' || (v_opt ->> 'vehicle') || ')', '')))
    where id = v_id;
    return true;
end;
$$;

-- ---------- Driver trip page ----------
create or replace function get_driver_trip(p_driver_token text)
returns json
language sql
security definer
set search_path = public
as $$
    select json_build_object(
        'id', id, 'status', status, 'booking_type', booking_type,
        'name', name, 'phone', phone,
        'pickup_location', pickup_location, 'destination', destination, 'legs', legs, 'stops', stops,
        'date', date, 'time', time, 'trip_type', trip_type, 'end_date', end_date, 'flight_number', flight_number,
        'round_trip', round_trip, 'return_date', return_date, 'return_time', return_time,
        'vehicle', vehicle, 'passengers', passengers, 'luggage', luggage, 'nationality', nationality,
        'payment_method', payment_method, 'payment_status', payment_status,
        'balance_due', case when payment_method = 'Cash to Driver' and payment_status <> 'paid'
            then round((coalesce(quote_total, 0) * case when add_vat then 1.15 else 1 end) - coalesce(deposit_paid, 0), 2)
            else 0 end,
        'currency', currency,
        'driver_name', driver_name, 'vehicle_plate', vehicle_plate, 'notes', notes,
        'driver_arrived', driver_arrived, 'trip_started', trip_started, 'trip_completed', trip_completed,
        'trip_cost', trip_cost
    )
    from bookings where driver_token = p_driver_token limit 1;
$$;

create or replace function driver_update_trip(p_driver_token text, p_action text, p_cost numeric default null)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    v_now text := to_char(now() at time zone 'Asia/Riyadh', 'DD Mon HH24:MI');
    v_text text;
begin
    if p_action = 'arrived' then
        update bookings set driver_arrived = v_now where driver_token = p_driver_token;
        v_text := '🚗 Driver arrived at pickup';
    elsif p_action = 'started' then
        update bookings set trip_started = v_now, status = 'in_progress' where driver_token = p_driver_token;
        v_text := '▶️ Driver started the trip';
    elsif p_action = 'completed' then
        update bookings set trip_completed = v_now, status = 'completed' where driver_token = p_driver_token;
        v_text := '🏁 Driver completed the trip';
    elsif p_action = 'cost' and p_cost is not null and p_cost >= 0 then
        update bookings set trip_cost = p_cost where driver_token = p_driver_token;
        v_text := '💰 Driver entered trip cost: ' || p_cost;
    else
        return false;
    end if;

    update bookings set
        updated_at = now(),
        activity = coalesce(activity, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('at', now(), 'text', v_text))
    where driver_token = p_driver_token;
    return found;
end;
$$;

revoke all on function get_booking_doc(text) from public;
revoke all on function accept_booking_quote(text, int) from public;
revoke all on function get_driver_trip(text) from public;
revoke all on function driver_update_trip(text, text, numeric) from public;
grant execute on function get_booking_doc(text) to anon, authenticated;
grant execute on function accept_booking_quote(text, int) to anon, authenticated;
grant execute on function get_driver_trip(text) to anon, authenticated;
grant execute on function driver_update_trip(text, text, numeric) to anon, authenticated;

notify pgrst, 'reload schema';
