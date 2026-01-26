'use server';

import { createClient } from '@/lib/supabase/server';
import { Profile } from '@/types';

export async function signIn(email: string, password: string) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  // Get user's profile to determine redirect
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'Failed to get user' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  // Return redirect URL for client to handle (avoids AbortError from server-side redirect)
  const redirectTo = profile?.role === 'admin' ? '/dashboard' : '/profile';
  return { redirectTo };
}

export async function signUp(
  email: string,
  password: string,
  fullName: string,
  orgName: string
) {
  const supabase = await createClient();

  // Sign up the user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError) {
    return { error: authError.message };
  }

  if (!authData.user) {
    return { error: 'Failed to create user' };
  }

  // Sign in immediately to get a valid session for RLS
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return { error: 'Failed to sign in: ' + signInError.message };
  }

  // Create the organization
  const { data: org, error: orgError } = await supabase
    .from('organizations')
    .insert({ name: orgName || 'My Rescue' })
    .select()
    .single();

  if (orgError) {
    return { error: 'Failed to create organization: ' + orgError.message };
  }

  // Create the profile as admin (first user in org)
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: authData.user.id,
      org_id: org.id,
      role: 'admin',
      full_name: fullName,
    });

  if (profileError) {
    return { error: 'Failed to create profile: ' + profileError.message };
  }

  // Return redirect URL for client to handle (avoids AbortError from server-side redirect)
  return { redirectTo: '/dashboard' };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // Return redirect URL for client to handle (avoids AbortError from server-side redirect)
  return { redirectTo: '/login' };
}

export async function getAuthUser() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single() as { data: Profile | null };

  if (!profile) {
    return null;
  }

  return {
    id: user.id,
    email: user.email!,
    role: profile.role,
    orgId: profile.org_id,
    fullName: profile.full_name,
  };
}

export async function deleteProfile() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  // Delete the profile (this will cascade or be handled by RLS)
  const { error: profileError } = await supabase
    .from('profiles')
    .delete()
    .eq('id', user.id);

  if (profileError) {
    return { error: 'Failed to delete profile: ' + profileError.message };
  }

  // Sign out the user
  await supabase.auth.signOut();

  // Return redirect URL for client to handle (avoids AbortError from server-side redirect)
  return { redirectTo: '/' };
}
