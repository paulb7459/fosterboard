'use client';

import { useState, useMemo } from 'react';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { isStale, formatDaysAgo, capitalizeFirst } from '@/lib/utils';
import { Species, AvailabilityStatus, DashboardFilters, DashboardFoster } from '@/types';
import { InviteFosterModal } from '@/components/InviteFosterModal';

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
}

export function DashboardClient({ fosters }: DashboardClientProps) {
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
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Availability Board</h1>
          <p className="mt-1 text-gray-600">
            View and manage foster availability across your network.
          </p>
        </div>
        <Button onClick={() => setShowInviteModal(true)}>Invite Foster</Button>
      </div>

      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search fosters..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={filters.species}
              onChange={(e) =>
                setFilters({ ...filters, species: e.target.value as Species | 'all' })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
              {speciesOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={filters.availability}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  availability: e.target.value as AvailabilityStatus | 'all',
                })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
              {availabilityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={filters.lastUpdated}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  lastUpdated: e.target.value as 'all' | 'recent' | 'stale',
                })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
              {lastUpdatedOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-500 mb-4">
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
                <h3 className="font-semibold text-gray-900">{foster.full_name}</h3>
                <div className="flex gap-1">
                  {stale && <Badge variant="stale">Stale</Badge>}
                  <Badge variant={availability}>
                    {availability === 'available' ? 'Available' : 'Not available'}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Species:</span>
                  <div className="flex flex-wrap gap-1">
                    {foster.species.length > 0 ? (
                      foster.species.map((s) => (
                        <Badge key={s} variant="species">
                          {capitalizeFirst(s)}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-gray-400">Not specified</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Capacity:</span>
                  <span className="text-gray-900">
                    {foster.capacity} spot{foster.capacity !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Last updated:</span>
                  <span className={stale ? 'text-orange-600' : 'text-gray-900'}>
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
