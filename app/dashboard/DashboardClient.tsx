'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { isStale, formatDaysAgo, capitalizeFirst } from '@/lib/utils';
import { Species, AvailabilityStatus, DashboardFilters, DashboardFoster, OnboardingStatus } from '@/types';
import { InviteFosterModal } from '@/components/InviteFosterModal';
import { OnboardingChecklist } from '@/components/OnboardingChecklist';

const speciesOptions: { value: Species | 'all'; label: string }[] = [
  { value: 'all', label: 'All Species' },
  { value: 'dog', label: 'Dog' },
  { value: 'cat', label: 'Cat' },
  { value: 'rabbit', label: 'Rabbit' },
  { value: 'bird', label: 'Bird' },
  { value: 'other', label: 'Other' },
];

const availabilityOptions: { value: AvailabilityStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'unavailable', label: 'Not Available' },
];

const lastUpdatedOptions: { value: 'all' | 'recent' | 'stale'; label: string }[] = [
  { value: 'all', label: 'Any Time' },
  { value: 'recent', label: 'Recently Updated' },
  { value: 'stale', label: 'Stale (>7 days)' },
];

interface DashboardClientProps {
  fosters: DashboardFoster[];
  onboardingStatus: OnboardingStatus | null;
}

export function DashboardClient({ fosters, onboardingStatus }: DashboardClientProps) {
  const [filters, setFilters] = useState<DashboardFilters>({
    search: '',
    species: 'all',
    availability: 'all',
    lastUpdated: 'all',
  });
  const [showInviteModal, setShowInviteModal] = useState(false);

  const filteredFosters = useMemo(() => {
    return fosters.filter((foster) => {
      if (
        filters.search &&
        !foster.full_name.toLowerCase().includes(filters.search.toLowerCase())
      ) {
        return false;
      }
      if (filters.species !== 'all' && !foster.species.includes(filters.species)) {
        return false;
      }
      const availability = foster.is_available ? 'available' : 'unavailable';
      if (filters.availability !== 'all' && availability !== filters.availability) {
        return false;
      }
      const updatedAt = new Date(foster.updated_at);
      if (filters.lastUpdated === 'stale' && !isStale(updatedAt)) {
        return false;
      }
      if (filters.lastUpdated === 'recent' && isStale(updatedAt)) {
        return false;
      }
      return true;
    });
  }, [filters, fosters]);

  return (
    <Container className="py-8">
      {onboardingStatus && (
        <OnboardingChecklist
          hasInvitedFoster={onboardingStatus.hasInvitedFoster}
          hasFosterInOrg={onboardingStatus.hasFosterInOrg}
          onOpenInviteModal={() => setShowInviteModal(true)}
        />
      )}

      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Availability Board</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600 dark:text-gray-300">
            View and manage foster availability across your network.
          </p>
        </div>
        <Button onClick={() => setShowInviteModal(true)} className="w-full sm:w-auto">Invite Foster</Button>
      </div>

      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search fosters..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
            <Select
              value={filters.species}
              onChange={(e) =>
                setFilters({ ...filters, species: e.target.value as Species | 'all' })
              }
            >
              {speciesOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={filters.availability}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  availability: e.target.value as AvailabilityStatus | 'all',
                })
              }
            >
              {availabilityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={filters.lastUpdated}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  lastUpdated: e.target.value as 'all' | 'recent' | 'stale',
                })
              }
            >
              {lastUpdatedOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Showing {filteredFosters.length} of {fosters.length} fosters
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredFosters.map((foster) => {
          const updatedAt = new Date(foster.updated_at);
          const stale = isStale(updatedAt);
          const availability = foster.is_available ? 'available' : 'unavailable';
          return (
            <Card key={foster.user_id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <Link
                  href={`/dashboard/fosters/${foster.user_id}`}
                  className="font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  {foster.full_name}
                </Link>
                <div className="flex gap-1">
                  {stale && <Badge variant="stale">Stale</Badge>}
                  <Badge variant={availability}>
                    {availability === 'available' ? 'Available' : 'Not available'}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 dark:text-gray-400">Species:</span>
                  <div className="flex flex-wrap gap-1">
                    {foster.species.length > 0 ? (
                      foster.species.map((s) => (
                        <Badge key={s} variant="species">
                          {capitalizeFirst(s)}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-gray-500 dark:text-gray-500">Not specified</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-gray-600 dark:text-gray-400">Capacity:</span>
                  <span className="text-gray-900 dark:text-gray-100">
                    {foster.capacity} spot{foster.capacity !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-gray-600 dark:text-gray-400">Last updated:</span>
                  <span className={stale ? 'text-orange-600 dark:text-orange-400' : 'text-gray-900 dark:text-gray-100'}>
                    {formatDaysAgo(updatedAt)}
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {filteredFosters.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          {fosters.length === 0
            ? 'No fosters yet. Invite fosters to get started!'
            : 'No fosters match your current filters.'}
        </div>
      )}

      <InviteFosterModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
      />
    </Container>
  );
}
