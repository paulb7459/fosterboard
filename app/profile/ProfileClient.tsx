'use client';

import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDaysAgo, capitalizeFirst } from '@/lib/utils';
import { Species } from '@/types';
import { updateFosterProfile, updateAvailability } from '@/lib/actions/foster';

const allSpecies: Species[] = ['dog', 'cat', 'rabbit', 'bird', 'other'];

interface ProfileClientProps {
  initialProfile: {
    fullName: string;
    email: string;
    capacity: number;
    species: string[];
    notes: string;
    isAvailable: boolean;
    updatedAt: string;
  };
}

export function ProfileClient({ initialProfile }: ProfileClientProps) {
  const [isAvailable, setIsAvailable] = useState(initialProfile.isAvailable);
  const [capacity, setCapacity] = useState(initialProfile.capacity);
  const [selectedSpecies, setSelectedSpecies] = useState<string[]>(
    initialProfile.species
  );
  const [notes, setNotes] = useState(initialProfile.notes);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSpeciesToggle = (species: Species) => {
    setSelectedSpecies((prev) =>
      prev.includes(species)
        ? prev.filter((s) => s !== species)
        : [...prev, species]
    );
  };

  const handleAvailabilityChange = async (available: boolean) => {
    setIsAvailable(available);
    setSaving(true);
    setMessage(null);

    try {
      const result = await updateAvailability(available);
      if (result.error) {
        setMessage({ type: 'error', text: result.error });
        setIsAvailable(!available); // Revert
      } else {
        setMessage({ type: 'success', text: 'Availability updated!' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update availability' });
      setIsAvailable(!available);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const result = await updateFosterProfile({
        capacity,
        species: selectedSpecies,
        notes,
      });

      if (result.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({ type: 'success', text: 'Profile saved successfully!' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container className="py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Foster Profile</h1>
          <p className="mt-1 text-gray-600">
            Manage your availability and fostering preferences.
          </p>
        </div>

        <Card className="p-6">
          <div className="space-y-6">
            {message && (
              <div
                className={`p-3 text-sm rounded-md border ${
                  message.type === 'success'
                    ? 'text-green-600 bg-green-50 border-green-200'
                    : 'text-red-600 bg-red-50 border-red-200'
                }`}
              >
                {message.text}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Availability
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleAvailabilityChange(true)}
                  disabled={saving}
                  className={`flex-1 py-3 px-4 rounded-md border-2 font-medium transition-colors ${
                    isAvailable
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Available
                </button>
                <button
                  type="button"
                  onClick={() => handleAvailabilityChange(false)}
                  disabled={saving}
                  className={`flex-1 py-3 px-4 rounded-md border-2 font-medium transition-colors ${
                    !isAvailable
                      ? 'border-gray-500 bg-gray-100 text-gray-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Not Available
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="capacity"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Capacity
              </label>
              <p className="text-sm text-gray-500 mb-2">
                Maximum number of animals you can foster at once.
              </p>
              <input
                type="number"
                id="capacity"
                min="0"
                max="20"
                value={capacity}
                onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Species Supported
              </label>
              <p className="text-sm text-gray-500 mb-3">
                Select all species you are willing to foster.
              </p>
              <div className="flex flex-wrap gap-3">
                {allSpecies.map((species) => (
                  <label
                    key={species}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSpecies.includes(species)}
                      onChange={() => handleSpeciesToggle(species)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-gray-700">
                      {capitalizeFirst(species)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="notes"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Notes
              </label>
              <p className="text-sm text-gray-500 mb-2">
                Any additional information about your fostering situation (yard,
                other pets, restrictions, etc.).
              </p>
              <textarea
                id="notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="e.g., I have a fenced backyard. No cats that need to be kept separate from dogs."
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Last updated: {formatDaysAgo(new Date(initialProfile.updatedAt))}
              </p>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </Container>
  );
}
