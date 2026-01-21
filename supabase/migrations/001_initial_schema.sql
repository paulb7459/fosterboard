-- FosterBoard Initial Schema
-- Tables, RLS policies, and triggers for auth + role-based access

-- ============================================
-- TABLES
-- ============================================

-- Organizations table
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id uuid REFERENCES organizations(id) NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'foster')),
  full_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Foster profiles table
CREATE TABLE foster_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  org_id uuid REFERENCES organizations(id) NOT NULL,
  capacity int DEFAULT 0,
  species text[] DEFAULT '{}',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Availability table
CREATE TABLE availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  org_id uuid REFERENCES organizations(id) NOT NULL,
  is_available boolean DEFAULT false,
  updated_at timestamptz DEFAULT now()
);

-- Invites table
CREATE TABLE invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid REFERENCES organizations(id) NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'foster' CHECK (role IN ('admin', 'foster')),
  token text UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  used_at timestamptz
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_profiles_org_id ON profiles(org_id);
CREATE INDEX idx_foster_profiles_org_id ON foster_profiles(org_id);
CREATE INDEX idx_foster_profiles_user_id ON foster_profiles(user_id);
CREATE INDEX idx_availability_org_id ON availability(org_id);
CREATE INDEX idx_availability_user_id ON availability(user_id);
CREATE INDEX idx_invites_token ON invites(token);
CREATE INDEX idx_invites_org_id ON invites(org_id);

-- ============================================
-- ENABLE RLS
-- ============================================

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE foster_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Organizations: users can read their own org
CREATE POLICY "Users can read own org"
  ON organizations FOR SELECT
  USING (
    id IN (SELECT org_id FROM profiles WHERE id = auth.uid())
  );

-- Profiles: users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

-- Profiles: admins can read all profiles in their org
CREATE POLICY "Admins can read org profiles"
  ON profiles FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Profiles: users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Foster profiles: users can read their own foster_profile
CREATE POLICY "Users can read own foster_profile"
  ON foster_profiles FOR SELECT
  USING (user_id = auth.uid());

-- Foster profiles: admins can read all foster_profiles in their org
CREATE POLICY "Admins can read org foster_profiles"
  ON foster_profiles FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Foster profiles: users can update their own foster_profile
CREATE POLICY "Users can update own foster_profile"
  ON foster_profiles FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Foster profiles: users can insert their own foster_profile
CREATE POLICY "Users can insert own foster_profile"
  ON foster_profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Availability: users can read their own availability
CREATE POLICY "Users can read own availability"
  ON availability FOR SELECT
  USING (user_id = auth.uid());

-- Availability: admins can read all availability in their org
CREATE POLICY "Admins can read org availability"
  ON availability FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Availability: users can update their own availability
CREATE POLICY "Users can update own availability"
  ON availability FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Availability: users can insert their own availability
CREATE POLICY "Users can insert own availability"
  ON availability FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Invites: admins can read invites in their org
CREATE POLICY "Admins can read org invites"
  ON invites FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Invites: admins can create invites for their org
CREATE POLICY "Admins can create org invites"
  ON invites FOR INSERT
  WITH CHECK (
    org_id IN (
      SELECT org_id FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Invites: anyone can read invite by token (for redemption)
CREATE POLICY "Anyone can read invite by token"
  ON invites FOR SELECT
  USING (true);

-- Invites: authenticated users can update invites (to mark as used)
CREATE POLICY "Authenticated users can update invites"
  ON invites FOR UPDATE
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- TRIGGERS FOR updated_at
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for foster_profiles
CREATE TRIGGER update_foster_profiles_updated_at
  BEFORE UPDATE ON foster_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger for availability
CREATE TRIGGER update_availability_updated_at
  BEFORE UPDATE ON availability
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
