'use server';

import { createClient } from '@/lib/supabase/server';

interface SubmitLeadData {
  orgName: string;
  contactName: string;
  email: string;
  fosterCount: string;
  notes: string;
  website: string; // Honeypot field
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export async function submitLead(data: SubmitLeadData): Promise<{ success?: boolean; error?: string }> {
  // Honeypot check - if website field is filled, silently reject
  // Bots often fill all fields, so this catches automated submissions
  if (data.website && data.website.trim() !== '') {
    // Return success to not alert the bot that it was caught
    return { success: true };
  }

  // Validate required fields
  if (!data.orgName || data.orgName.trim() === '') {
    return { error: 'Organization name is required' };
  }

  if (!data.email || data.email.trim() === '') {
    return { error: 'Email is required' };
  }

  if (!isValidEmail(data.email.trim())) {
    return { error: 'Please enter a valid email address' };
  }

  // Parse foster count (optional)
  let fosterCount: number | null = null;
  if (data.fosterCount && data.fosterCount.trim() !== '') {
    const parsed = parseInt(data.fosterCount, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      fosterCount = parsed;
    }
  }

  const supabase = await createClient();

  const { error } = await supabase.from('leads').insert({
    org_name: data.orgName.trim(),
    contact_name: data.contactName?.trim() || null,
    email: data.email.trim().toLowerCase(),
    foster_count: fosterCount,
    notes: data.notes?.trim() || null,
    source: 'web',
    status: 'new',
  });

  if (error) {
    console.error('Error submitting lead:', error);
    return { error: 'Something went wrong. Please try again.' };
  }

  return { success: true };
}
