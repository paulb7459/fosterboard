-- Admin Notes for Foster Profiles
-- Adds admin_notes column and policy for admin updates

-- Add admin_notes column to foster_profiles
ALTER TABLE foster_profiles ADD COLUMN admin_notes text;

-- Allow admins to update any foster_profile in their org
-- (Covers updating admin_notes for any foster)
CREATE POLICY "Admins can update org foster_profiles"
  ON foster_profiles FOR UPDATE
  USING (
    org_id IN (
      SELECT org_id FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    org_id IN (
      SELECT org_id FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
