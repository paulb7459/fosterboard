'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

function generateToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export async function createInvite(email: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  // Get user's org_id and verify they're an admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return { error: 'Not authorized' };
  }

  const token = generateToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

  const { data: invite, error } = await supabase
    .from('invites')
    .insert({
      org_id: profile.org_id,
      email,
      role: 'foster',
      token,
      expires_at: expiresAt.toISOString(),
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Return the invite link
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const inviteLink = `${baseUrl}/accept-invite?token=${token}`;

  revalidatePath('/dashboard');

  return { inviteLink, invite };
}

export async function getInviteByToken(token: string) {
  const supabase = await createClient();

  const { data: invite, error } = await supabase
    .from('invites')
    .select('*, organizations(name)')
    .eq('token', token)
    .single();

  if (error || !invite) {
    return { error: 'Invalid invite token' };
  }

  if (invite.used_at) {
    return { error: 'This invite has already been used' };
  }

  if (new Date(invite.expires_at) < new Date()) {
    return { error: 'This invite has expired' };
  }

  return { invite };
}

export async function redeemInvite(token: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  // Get the invite
  const { data: invite, error: inviteError } = await supabase
    .from('invites')
    .select('*')
    .eq('token', token)
    .single();

  if (inviteError || !invite) {
    return { error: 'Invalid invite token' };
  }

  if (invite.used_at) {
    return { error: 'This invite has already been used' };
  }

  if (new Date(invite.expires_at) < new Date()) {
    return { error: 'This invite has expired' };
  }

  // Check if user already has a profile
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .single();

  if (existingProfile) {
    return { error: 'You already have a profile' };
  }

  // Create profile
  const { error: profileError } = await supabase.from('profiles').insert({
    id: user.id,
    org_id: invite.org_id,
    role: invite.role,
    full_name: invite.email.split('@')[0], // Placeholder name from email
  });

  if (profileError) {
    return { error: 'Failed to create profile: ' + profileError.message };
  }

  // Create foster_profile
  const { error: fosterError } = await supabase.from('foster_profiles').insert({
    user_id: user.id,
    org_id: invite.org_id,
    capacity: 0,
    species: [],
    notes: '',
  });

  if (fosterError) {
    return { error: 'Failed to create foster profile: ' + fosterError.message };
  }

  // Create availability
  const { error: availError } = await supabase.from('availability').insert({
    user_id: user.id,
    org_id: invite.org_id,
    is_available: false,
  });

  if (availError) {
    return { error: 'Failed to create availability: ' + availError.message };
  }

  // Mark invite as used
  await supabase
    .from('invites')
    .update({ used_at: new Date().toISOString() })
    .eq('id', invite.id);

  return { success: true };
}
