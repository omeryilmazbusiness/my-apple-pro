-- My Apple Pro - Supabase Schema
-- Run this in Supabase SQL Editor

CREATE TYPE user_role AS ENUM ('admin', 'user');

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role user_role NOT NULL DEFAULT 'user',
  device_id TEXT UNIQUE,
  password_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  device_name TEXT,
  device_model TEXT,
  os_version TEXT,
  ip_address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  last_seen TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE keystroke_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  context_app TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  log_date DATE GENERATED ALWAYS AS (logged_at::DATE) STORED,
  log_hour INT GENERATED ALWAYS AS (EXTRACT(HOUR FROM logged_at)::INT) STORED
);

CREATE INDEX idx_keystroke_logs_date ON keystroke_logs(log_date);
CREATE INDEX idx_keystroke_logs_profile ON keystroke_logs(profile_id);
CREATE INDEX idx_keystroke_logs_hour ON keystroke_logs(log_hour);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE keystroke_logs ENABLE ROW LEVEL SECURITY;

-- Admin can read all
CREATE POLICY admin_read_all_profiles ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

CREATE POLICY admin_read_all_devices ON devices FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

CREATE POLICY admin_read_all_logs ON keystroke_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- Users can insert their own logs
CREATE POLICY user_insert_logs ON keystroke_logs FOR INSERT WITH CHECK (
  profile_id = auth.uid()
);

CREATE POLICY user_read_own_logs ON keystroke_logs FOR SELECT USING (
  profile_id = auth.uid()
);
