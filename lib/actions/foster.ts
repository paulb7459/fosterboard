'use server';

import { createClient } from '@/lib/supabase/server';
import { getEmailForUser } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { DashboardFoster, FosterDetail } from '@/types';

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
  fullName: string;
  capacity: number;
  species: string[];
  notes: string;
  phone: string;
  okToText: boolean;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  // Update name in profiles table
  if (data.fullName) {
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: data.fullName })
      .eq('id', user.id);

    if (profileError) {
      return { error: profileError.message };
    }
  }

  // Update foster_profiles table
  const { error } = await supabase
    .from('foster_profiles')
    .update({
      capacity: data.capacity,
      species: data.species,
      notes: data.notes,
      phone: data.phone || null,
      ok_to_text: data.okToText,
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

export async function getFosterDetail(userId: string): Promise<{
  foster: FosterDetail | null;
  error?: string;
}> {
  const supabase = await createClient();

  // Get current user and verify admin
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { foster: null, error: 'Not authenticated' };
  }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single();

  if (!adminProfile || adminProfile.role !== 'admin') {
    return { foster: null, error: 'Not authorized' };
  }

  // Get foster profile (including admin_notes, phone, ok_to_text)
  const { data: fosterProfile, error: fpError } = await supabase
    .from('foster_profiles')
    .select('user_id, capacity, species, notes, admin_notes, phone, ok_to_text, updated_at')
    .eq('user_id', userId)
    .eq('org_id', adminProfile.org_id)
    .single();

  if (fpError || !fosterProfile) {
    return { foster: null, error: 'Foster not found' };
  }

  // Get profile name
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', userId)
    .single();

  // Get availability
  const { data: availability } = await supabase
    .from('availability')
    .select('is_available, updated_at')
    .eq('user_id', userId)
    .single();

  // Get email using admin client (secure access to auth.users)
  const fosterEmail = await getEmailForUser(userId);

  return {
    foster: {
      user_id: fosterProfile.user_id,
      full_name: profile?.full_name || 'Unknown',
      email: fosterEmail,
      phone: fosterProfile.phone,
      ok_to_text: fosterProfile.ok_to_text,
      capacity: fosterProfile.capacity,
      species: fosterProfile.species,
      notes: fosterProfile.notes,
      admin_notes: fosterProfile.admin_notes,
      is_available: availability?.is_available ?? false,
      availability_updated_at: availability?.updated_at ?? new Date().toISOString(),
      profile_updated_at: fosterProfile.updated_at,
    },
  };
}

export async function updateAdminNotes(
  userId: string,
  adminNotes: string
): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createClient();

  // Get current user and verify admin
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single();

  if (!adminProfile || adminProfile.role !== 'admin') {
    return { error: 'Not authorized' };
  }

  const { error } = await supabase
    .from('foster_profiles')
    .update({ admin_notes: adminNotes })
    .eq('user_id', userId)
    .eq('org_id', adminProfile.org_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/dashboard/fosters/${userId}`);
  revalidatePath('/dashboard');

  return { success: true };
}
