-- Run once in Supabase > SQL Editor.
-- Adds the booking details the admin panel shows (customer name, pickup time,
-- flight number, service type, driver notes). Safe to run more than once.

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS time text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS flight_number text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS service_type text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS notes text;

-- Ask the API to pick up the new columns immediately.
NOTIFY pgrst, 'reload schema';
