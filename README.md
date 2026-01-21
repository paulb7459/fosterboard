# FosterBoard

A SaaS application for foster-based animal rescues to manage foster availability.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase (Auth + Database)

## Getting Started

### 1. Environment Variables

Create a `.env.local` file in the root directory:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Get these values from your [Supabase Dashboard](https://supabase.com/dashboard) under Project Settings > API.

### 2. Database Setup

Run the SQL migration in your Supabase SQL Editor:

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
4. Run the query

This creates:
- `organizations` - Rescue organizations
- `profiles` - User profiles with roles (admin/foster)
- `foster_profiles` - Foster-specific data (capacity, species, notes)
- `availability` - Foster availability status
- `invites` - Invite tokens for adding fosters

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## User Roles

### Admin
- Creates the organization on sign-up
- Views the availability dashboard (`/dashboard`)
- Can invite fosters to join the organization
- Can view their own profile if they have one

### Foster
- Joins via invite link from an admin
- Manages their availability and profile (`/profile`)
- Cannot access the admin dashboard

## Testing Auth & RLS

### Sign Up as Admin
1. Go to `/login` and click "Create one"
2. Fill in your name, organization name, email, and password
3. You'll be redirected to `/dashboard` as an admin

### Invite a Foster
1. As an admin, click "Invite Foster" on the dashboard
2. Enter the foster's email and name
3. Copy the generated invite link
4. Share the link with the foster

### Accept an Invite
1. Open the invite link (e.g., `/accept-invite?token=...`)
2. Create an account or sign in
3. You'll be redirected to `/profile` as a foster

### Test RLS Policies
- Fosters can only see/edit their own data
- Admins can see all fosters in their organization
- Users cannot see data from other organizations

## Commands

```bash
npm run dev    # Start development server
npm run build  # Production build
npm run start  # Start production server
npm run lint   # Run ESLint
```

## Project Structure

```
app/
  ├── page.tsx              # Landing page
  ├── login/page.tsx        # Auth page (sign in/up)
  ├── dashboard/            # Admin dashboard
  ├── profile/              # Foster profile
  └── accept-invite/        # Invite redemption
components/
  ├── ui/                   # Reusable UI components
  ├── layout/               # Layout components (Navbar)
  └── InviteFosterModal.tsx # Invite modal
lib/
  ├── supabase/             # Supabase clients
  ├── actions/              # Server actions
  └── utils.ts              # Utility functions
types/
  └── index.ts              # TypeScript types
supabase/
  └── migrations/           # SQL migrations
```
