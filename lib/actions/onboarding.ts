'use server';

import { createClient } from '@/lib/supabase/server';
import { OnboardingStatus } from '@/types';

export async function getOnboardingStatus(): Promise<OnboardingStatus | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Get user's profile to verify admin and get org_id
  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return null;
  }

  // Check if admin has created at least 1 invite
  const { count: inviteCount } = await supabase
    .from('invites')
    .select('*', { count: 'exact', head: true })
    .eq('org_id', profile.org_id);

  // Check if admin has set their own availability (row exists)
  const { data: availability } = await supabase
    .from('availability')
    .select('id')
    .eq('user_id', user.id)
    .single();

  // Check if there's at least 1 foster profile in the org (excluding admin's own if they have one)
  const { count: fosterCount } = await supabase
    .from('foster_profiles')
    .select('*', { count: 'exact', head: true })
    .eq('org_id', profile.org_id)
    .neq('user_id', user.id);

  return {
    hasInvitedFoster: (inviteCount ?? 0) > 0,
    hasSetAvailability: !!availability,
    hasFosterInOrg: (fosterCount ?? 0) > 0,
  };
}
