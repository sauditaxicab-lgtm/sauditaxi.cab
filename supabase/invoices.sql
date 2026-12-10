-- Run once in Supabase > SQL Editor (after booking_admin.sql). Safe to run more than once.
-- Invoices, payments/receipts and B2B companies.

create extension if not exists pgcrypto;

-- ---------- Companies (B2B customers: agencies, hotels, corporates) ----------
create table if not exists companies (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    contact_name text,
    phone text,
    email text,
    address text,
    vat_number text,
    notes text,
    created_at timestamptz not null default now()
);

-- ---------- Invoices ----------
create table if not exists invoices (
    id uuid primary key default gen_random_uuid(),
    invoice_number bigint generated always as identity (start with 1001) unique,
    -- Secret part of the customer's link: /invoice/<token>
    token text not null unique default encode(gen_random_bytes(16), 'hex'),
    status text not null default 'draft' check (status in ('draft', 'issued', 'partial', 'paid', 'void')),
    company_id uuid references companies(id) on delete set null,
    customer_name text,
    customer_phone text,
    customer_email text,
    customer_address text,
    customer_vat text,
    issue_date date not null default current_date,
    due_date date,
    currency text not null default 'SAR',
    -- [{ "description": "...", "quantity": 1, "unit_price": 350, "booking_id": "..." }]
    items jsonb not null default '[]'::jsonb,
    discount numeric not null default 0,
    vat_percent numeric not null default 0,
    total numeric not null default 0,
    amount_paid numeric not null default 0,
    notes text,
    terms text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    issued_at timestamptz
);
create index if not exists invoices_company_idx on invoices (company_id);
create index if not exists invoices_issue_date_idx on invoices (issue_date);

-- ---------- Payments (each one gets its own receipt number) ----------
create table if not exists payments (
    id uuid primary key default gen_random_uuid(),
    receipt_number bigint generated always as identity (start with 5001) unique,
    invoice_id uuid not null references invoices(id) on delete cascade,
    amount numeric not null check (amount > 0),
    method text not null default 'Cash',
    paid_at date not null default current_date,
    reference text,
    notes text,
    created_at timestamptz not null default now()
);
create index if not exists payments_invoice_idx on payments (invoice_id);
create index if not exists payments_paid_at_idx on payments (paid_at);

-- Which invoice a booking was billed on (prevents billing it twice).
alter table bookings add column if not exists invoice_id uuid;

-- ---------- Access: admin only ----------
alter table companies enable row level security;
alter table invoices enable row level security;
alter table payments enable row level security;
drop policy if exists "Admin full access to companies" on companies;
drop policy if exists "Admin full access to invoices" on invoices;
drop policy if exists "Admin full access to payments" on payments;
create policy "Admin full access to companies" on companies for all to authenticated using (true) with check (true);
create policy "Admin full access to invoices" on invoices for all to authenticated using (true) with check (true);
create policy "Admin full access to payments" on payments for all to authenticated using (true) with check (true);

-- Customers only see the one invoice whose secret token is in their link
-- (never drafts), with its payments and the billed company.
create or replace function get_invoice_by_token(p_token text)
returns json
language sql
security definer
set search_path = public
as $$
    select json_build_object(
        'invoice', to_jsonb(i) - 'company_id',
        'company', (select to_jsonb(c) - 'notes' from companies c where c.id = i.company_id),
        'payments', coalesce((select jsonb_agg(to_jsonb(p) - 'notes' order by p.paid_at, p.receipt_number)
                              from payments p where p.invoice_id = i.id), '[]'::jsonb)
    )
    from invoices i
    where i.token = p_token and i.status <> 'draft'
    limit 1;
$$;

revoke all on function get_invoice_by_token(text) from public;
grant execute on function get_invoice_by_token(text) to anon, authenticated;

notify pgrst, 'reload schema';
