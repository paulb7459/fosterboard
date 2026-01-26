'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getOrgName(): Promise<{ name: string | null; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { name: null, error: 'Not authenticated' };
  }

  // Get user's org_id from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) {
    return { name: null, error: 'No organization found' };
  }

  // Get org name
  const { data: org, error } = await supabase
    .from('organizations')
    .select('name')
    .eq('id', profile.org_id)
    .single();

  if (error) {
    return { name: null, error: error.message };
  }

  return { name: org?.name || null };
}

export async function updateOrgName(name: string): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  // Get user's profile to verify admin and get org_id
  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return { error: 'Not authorized' };
  }

  if (!profile.org_id) {
    return { error: 'No organization found' };
  }

  // Update org name
  const { error } = await supabase
    .from('organizations')
    .update({ name })
    .eq('id', profile.org_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard');

  return { success: true };
}
