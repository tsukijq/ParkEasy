-- Enable btree_gist extension (required for exclusion constraints with mixed types)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Create a custom time range type for use in exclusion constraints
CREATE TYPE timerange AS RANGE (subtype = time);

-- Add exclusion constraint to prevent overlapping active bookings on the same spot+date.
-- This is a database-level guarantee that complements the FOR UPDATE lock in book_slot.
ALTER TABLE bookings
  ADD CONSTRAINT unique_slot_timerange
  EXCLUDE USING gist (
    spot_id WITH =,
    booking_date WITH =,
    timerange(start_time, end_time) WITH &&
  )
  WHERE (status = 'active');;
