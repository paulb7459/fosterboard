'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { DashboardFoster } from '@/types';

export async function getDashboardFosters(): Promise<{
  fosters: DashboardFoster[];
  error?: string;
}> {
  const supabase = await createClient();

  // Get current user's org_id
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { fosters: [], error: 'Not authenticated' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return { fosters: [], error: 'Not authorized' };
  }

  // Query foster data - use separate queries for reliability
  const { data: fosterProfiles, error: fpError } = await supabase
    .from('foster_profiles')
    .select('user_id, capacity, species, notes')
    .eq('org_id', profile.org_id);

  if (fpError) {
    return { fosters: [], error: fpError.message };
  }

  const userIds = (fosterProfiles || []).map((fp) => fp.user_id);

  if (userIds.length === 0) {
    return { fosters: [] };
  }

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name')
    .in('id', userIds);

  const { data: availabilities } = await supabase
    .from('availability')
    .select('user_id, is_available, updated_at')
    .in('user_id', userIds);

  // Build lookup maps
  const profileMap = new Map(
    (profiles || []).map((p) => [p.id, p.full_name])
  );
  const availMap = new Map(
    (availabilities || []).map((a) => [a.user_id, a])
  );

  // Transform to DashboardFoster format
  const fosters: DashboardFoster[] = (fosterProfiles || []).map((item) => {
    const avail = availMap.get(item.user_id);
    return {
      user_id: item.user_id,
      full_name: profileMap.get(item.user_id) || 'Unknown',
      capacity: item.capacity,
      species: item.species,
      notes: item.notes,
      is_available: avail?.is_available ?? false,
      updated_at: avail?.updated_at ?? new Date().toISOString(),
    };
  });

  return { fosters };
}

export async function updateFosterProfile(data: {
  capacity: number;
  species: string[];
  notes: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('foster_profiles')
    .update({
      capacity: data.capacity,
      species: data.species,
      notes: data.notes,
    })
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/profile');
  revalidatePath('/dashboard');

  return { success: true };
}

export async function updateAvailability(isAvailable: boolean) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('availability')
    .update({ is_available: isAvailable })
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/profile');
  revalidatePath('/dashboard');

  return { success: true };
}

export async function getMyFosterProfile() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single();

  const { data: fosterProfile } = await supabase
    .from('foster_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  const { data: availability } = await supabase
    .from('availability')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return {
    profile,
    fosterProfile,
    availability,
    email: user.email,
  };
}
