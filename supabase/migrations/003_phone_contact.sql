-- Phone Contact Fields for Foster Profiles
-- Adds phone number and text consent without duplicating email

-- Add contact columns to foster_profiles
ALTER TABLE foster_profiles
  ADD COLUMN phone text,
  ADD COLUMN ok_to_text boolean NOT NULL DEFAULT false;

-- No new RLS policies needed:
-- Existing "Users can read own foster_profile" allows fosters to see their own phone
-- Existing "Users can update own foster_profile" allows fosters to update their phone
-- Existing "Admins can read org foster_profiles" allows admins to see foster phones
-- Existing "Admins can update org foster_profiles" allows admins to update if needed
