# Task: Implement Supabase Auth + Role-Based Access

## Plan
- [x] Create SQL migration with tables, RLS policies, and triggers
- [x] Install Supabase packages (@supabase/supabase-js, @supabase/ssr)
- [x] Create Supabase clients (browser + server + middleware helper)
- [x] Update types with database models
- [x] Create auth actions (signIn, signUp, signOut)
- [x] Update login page with real auth forms
- [x] Create middleware for route protection
- [x] Update dashboard with real data + invite button
- [x] Create invite actions and modal component
- [x] Update profile page with real data + save actions
- [x] Create accept-invite page
- [x] Update Navbar with auth-aware navigation
- [x] Update README with setup instructions
- [x] Verify build succeeds

## Review

### Changes Made

1. **Database Schema** (`supabase/migrations/001_initial_schema.sql`)
   - Created 5 tables: organizations, profiles, foster_profiles, availability, invites
   - Added indexes for performance
   - Enabled RLS on all tables
   - Created policies for role-based access (admins see org data, fosters see own data)
   - Added triggers for automatic `updated_at` timestamps

2. **Supabase Clients** (`lib/supabase/`)
   - `client.ts` - Browser client for client components
   - `server.ts` - Server client for server components/actions
   - `middleware.ts` - Helper for session refresh in middleware

3. **Types** (`types/index.ts`)
   - Added database types: Organization, Profile, DbFosterProfile, DbAvailability, Invite
   - Added UI types: DashboardFoster, AuthUser, UserRole

4. **Auth Actions** (`lib/actions/auth.ts`)
   - `signIn()` - Sign in with redirect based on role
   - `signUp()` - Creates org + admin profile automatically
   - `signOut()` - Logs out and redirects to login
   - `getAuthUser()` - Gets current user with profile data

5. **Foster Actions** (`lib/actions/foster.ts`)
   - `getDashboardFosters()` - Fetches all fosters for org (admin only)
   - `updateFosterProfile()` - Updates foster's capacity, species, notes
   - `updateAvailability()` - Updates foster's availability status
   - `getMyFosterProfile()` - Fetches logged-in user's foster data

6. **Invite Actions** (`lib/actions/invite.ts`)
   - `createInvite()` - Creates invite with unique token
   - `getInviteByToken()` - Validates invite token
   - `redeemInvite()` - Creates profile + foster_profile + availability

7. **Middleware** (`middleware.ts`)
   - Refreshes auth session on every request
   - Protects /dashboard (admin only)
   - Protects /profile (authenticated users)
   - Redirects unauthorized users appropriately

8. **Pages Updated**
   - `/login` - Real sign-in/sign-up forms with toggle
   - `/dashboard` - Server component + client filtering, invite button
   - `/profile` - Real data with save functionality
   - `/accept-invite` - New route for invite redemption

9. **Components**
   - `Navbar` - Auth-aware navigation with sign out
   - `InviteFosterModal` - Modal for creating invites

### Files Created
- `supabase/migrations/001_initial_schema.sql`
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/middleware.ts`
- `lib/actions/auth.ts`
- `lib/actions/foster.ts`
- `lib/actions/invite.ts`
- `middleware.ts`
- `app/dashboard/DashboardClient.tsx`
- `app/profile/ProfileClient.tsx`
- `app/accept-invite/page.tsx`
- `app/accept-invite/AcceptInviteClient.tsx`
- `components/InviteFosterModal.tsx`
- `.env.example`
- `.env.local`
- `tasks/todo.md`

### Files Modified
- `types/index.ts`
- `app/login/page.tsx`
- `app/dashboard/page.tsx`
- `app/profile/page.tsx`
- `components/layout/Navbar.tsx`
- `README.md`
- `package.json` (Supabase packages added)

### Notes
- Build passes with no errors
- Lint passes with no warnings
- The `.env.local` file contains placeholder values - user must replace with actual Supabase credentials
- Next.js shows a deprecation warning about middleware (recommends "proxy" instead) - this is a Next.js 16 change that doesn't affect functionality
- RLS policies ensure data isolation between organizations
