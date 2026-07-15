-- ParkEasy Database Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL)

-- ============================================
-- PROFILES (extends Supabase Auth users)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  student_id TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'staff', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, student_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'student_id'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- PARKING LOCATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS parking_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  image_url TEXT,
  rate_per_hour NUMERIC(10,2) NOT NULL DEFAULT 50.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- PARKING SPOTS
-- ============================================
CREATE TABLE IF NOT EXISTS parking_spots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES parking_locations(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  floor_label TEXT NOT NULL,
  spot_type TEXT NOT NULL DEFAULT 'standard' CHECK (spot_type IN ('standard', 'compact', 'ev', 'disabled')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(location_id, code)
);

-- ============================================
-- BOOKINGS
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  spot_id UUID NOT NULL REFERENCES parking_spots(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES parking_locations(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  vehicle_number TEXT NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_time_range CHECK (end_time > start_time)
);

-- Fast overlap detection
CREATE INDEX IF NOT EXISTS idx_bookings_spot_date
  ON bookings(spot_id, booking_date)
  WHERE status = 'active';

-- User history lookup
CREATE INDEX IF NOT EXISTS idx_bookings_user
  ON bookings(user_id, created_at DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_spots ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Parking locations: anyone authenticated can read
CREATE POLICY "Authenticated users can read locations"
  ON parking_locations FOR SELECT
  TO authenticated
  USING (true);

-- Parking spots: anyone authenticated can read
CREATE POLICY "Authenticated users can read spots"
  ON parking_spots FOR SELECT
  TO authenticated
  USING (true);

-- Bookings: users can read all (to see spot availability), but only modify own
CREATE POLICY "Authenticated users can read all bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================
-- SEED DATA (matches current mock data)
-- ============================================
INSERT INTO parking_locations (id, name, address, image_url, rate_per_hour) VALUES
  ('00000000-0000-0000-0000-000000000001', 'San Sebastian Church', 'Quiapo, Manila', NULL, 50.00)
ON CONFLICT DO NOTHING;

-- Floor B1 spots
INSERT INTO parking_spots (location_id, code, floor_label, spot_type) VALUES
  ('00000000-0000-0000-0000-000000000001', 'B1-01', 'B1', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'B1-02', 'B1', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'B1-03', 'B1', 'compact'),
  ('00000000-0000-0000-0000-000000000001', 'B1-04', 'B1', 'ev'),
  ('00000000-0000-0000-0000-000000000001', 'B1-05', 'B1', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'B1-06', 'B1', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'B1-07', 'B1', 'disabled'),
  ('00000000-0000-0000-0000-000000000001', 'B1-08', 'B1', 'standard')
ON CONFLICT DO NOTHING;

-- Floor G spots
INSERT INTO parking_spots (location_id, code, floor_label, spot_type) VALUES
  ('00000000-0000-0000-0000-000000000001', 'G-01', 'G', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'G-02', 'G', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'G-03', 'G', 'compact'),
  ('00000000-0000-0000-0000-000000000001', 'G-04', 'G', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'G-05', 'G', 'ev'),
  ('00000000-0000-0000-0000-000000000001', 'G-06', 'G', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'G-07', 'G', 'standard'),
  ('00000000-0000-0000-0000-000000000001', 'G-08', 'G', 'disabled')
ON CONFLICT DO NOTHING;

-- Enable Realtime on bookings table (for live slot status updates)
ALTER PUBLICATION supabase_realtime ADD TABLE bookings;
