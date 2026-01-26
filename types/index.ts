export type Species = 'dog' | 'cat' | 'rabbit' | 'bird' | 'other';

export type AvailabilityStatus = 'available' | 'unavailable';

export type UserRole = 'admin' | 'foster';

// Database types
export interface Organization {
  id: string;
  name: string;
  created_at: string;
}

export interface Profile {
  id: string;
  org_id: string;
  role: UserRole;
  full_name: string;
  created_at: string;
}

export interface DbFosterProfile {
  id: string;
  user_id: string;
  org_id: string;
  capacity: number;
  species: string[];
  notes: string | null;
  admin_notes: string | null;
  phone: string | null;
  ok_to_text: boolean;
  created_at: string;
  updated_at: string;
}

// Admin view of a single foster's complete profile
export interface FosterDetail {
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  ok_to_text: boolean;
  capacity: number;
  species: string[];
  notes: string | null;
  admin_notes: string | null;
  is_available: boolean;
  availability_updated_at: string;
  profile_updated_at: string;
}

export interface DbAvailability {
  id: string;
  user_id: string;
  org_id: string;
  is_available: boolean;
  updated_at: string;
}

export interface Invite {
  id: string;
  org_id: string;
  email: string;
  role: UserRole;
  token: string;
  expires_at: string;
  created_at: string;
  used_at: string | null;
}

// UI types (used in components)
export interface Foster {
  id: string;
  name: string;
  email: string;
  availability: AvailabilityStatus;
  species: Species[];
  capacity: number;
  currentCount: number;
  lastUpdatedAt: Date;
  notes?: string;
}

export interface FosterProfile {
  id: string;
  name: string;
  email: string;
  availability: AvailabilityStatus;
  species: Species[];
  capacity: number;
  notes: string;
  lastUpdatedAt: Date;
}

export interface DashboardFilters {
  search: string;
  species: Species | 'all';
  availability: AvailabilityStatus | 'all';
  lastUpdated: 'all' | 'recent' | 'stale';
}

export type BadgeVariant = 'available' | 'unavailable' | 'stale' | 'species';

// Dashboard data from database join
export interface DashboardFoster {
  user_id: string;
  full_name: string;
  capacity: number;
  species: string[];
  notes: string | null;
  is_available: boolean;
  updated_at: string;
}

// Auth state for navbar/context
export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  orgId: string;
  fullName: string;
}

// Lead capture
export interface Lead {
  id: string;
  org_name: string;
  contact_name: string | null;
  email: string;
  foster_count: number | null;
  notes: string | null;
  created_at: string;
  source: string;
  status: string;
}

// Admin onboarding status
export interface OnboardingStatus {
  hasInvitedFoster: boolean;
  hasFosterInOrg: boolean;
}
