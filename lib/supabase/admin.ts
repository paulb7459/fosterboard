import { createClient } from '@supabase/supabase-js';

/**
 * Creates a Supabase client with service role privileges.
 * IMPORTANT: Only use this server-side in trusted server actions.
 * Never expose this client or the service role key to the client.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing Supabase admin configuration');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Fetches a user's email from auth.users using admin privileges.
 * Only call this from server actions after verifying the caller is an admin.
 */
export async function getEmailForUser(userId: string): Promise<string | null> {
  try {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient.auth.admin.getUserById(userId);

    if (error || !data.user) {
      return null;
    }

    return data.user.email || null;
  } catch {
    return null;
  }
}
