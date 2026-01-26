'use client';

import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { Checkbox } from '@/components/ui/Checkbox';
import { formatDaysAgo, capitalizeFirst } from '@/lib/utils';
import { Species } from '@/types';
import { updateFosterProfile, updateAvailability } from '@/lib/actions/foster';
import { deleteProfile } from '@/lib/actions/auth';

const allSpecies: Species[] = ['dog', 'cat', 'rabbit', 'bird', 'other'];

interface ProfileClientProps {
  initialProfile: {
    fullName: string;
    email: string;
    capacity: number;
    species: string[];
    notes: string;
    phone: string;
    okToText: boolean;
    isAvailable: boolean;
    updatedAt: string;
  };
}

export function ProfileClient({ initialProfile }: ProfileClientProps) {
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [isAvailable, setIsAvailable] = useState(initialProfile.isAvailable);
  const [capacity, setCapacity] = useState(initialProfile.capacity);
  const [selectedSpecies, setSelectedSpecies] = useState<string[]>(
    initialProfile.species
  );
  const [notes, setNotes] = useState(initialProfile.notes);
  const [phone, setPhone] = useState(initialProfile.phone);
  const [okToText, setOkToText] = useState(initialProfile.okToText);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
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
        fullName,
        capacity,
        species: selectedSpecies,
        notes,
        phone,
        okToText,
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

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
      return;
    }

    setDeleting(true);
    try {
      const result = await deleteProfile();
      if (result?.error) {
        setMessage({ type: 'error', text: result.error });
        setDeleting(false);
      } else if (result?.redirectTo) {
        window.location.href = result.redirectTo;
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete profile' });
      setDeleting(false);
    }
  };

  return (
    <Container className="py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {fullName ? `${fullName}'s Profile` : 'My Foster Profile'}
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-300">
            Manage your availability and fostering preferences.
          </p>
        </div>

        <Card className="p-6">
          <div className="space-y-6">
            {message && (
              <div
                className={`p-3 text-sm rounded-md border flex items-start gap-2 ${
                  message.type === 'success'
                    ? 'text-green-600 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-900/30 dark:border-green-800'
                    : 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-900/30 dark:border-red-800'
                }`}
              >
                {message.type === 'success' ? (
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                )}
                <span>{message.text}</span>
              </div>
            )}

            <div>
              <Label htmlFor="fullName">Your Name</Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                This name will be visible to rescue admins.
              </p>
              <Input
                type="text"
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full"
              />
            </div>

            <div>
              <Label className="mb-3">Availability</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleAvailabilityChange(true)}
                  disabled={saving}
                  className={`flex-1 py-3 px-4 rounded-md border-2 font-medium transition-colors ${
                    isAvailable
                      ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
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
                      ? 'border-gray-500 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  Not Available
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="capacity">Capacity</Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Maximum number of animals you can foster at once.
              </p>
              <Input
                type="number"
                id="capacity"
                min={0}
                max={20}
                value={capacity}
                onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
                className="w-full sm:w-32"
              />
            </div>

            <div>
              <Label>Species Supported</Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Select all species you are willing to foster.
              </p>
              <div className="flex flex-wrap gap-3">
                {allSpecies.map((species) => (
                  <Checkbox
                    key={species}
                    checked={selectedSpecies.includes(species)}
                    onChange={() => handleSpeciesToggle(species)}
                    label={capitalizeFirst(species)}
                  />
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Any additional information about your fostering situation (yard,
                other pets, restrictions, etc.).
              </p>
              <Textarea
                id="notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., I have a fenced backyard. No cats that need to be kept separate from dogs."
              />
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-base font-medium text-gray-900 dark:text-white mb-4">
                Contact Preferences
              </h3>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Optional. Admins may use this to contact you about placements.
                  </p>
                  <Input
                    type="tel"
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="w-full sm:w-64"
                  />
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={okToText}
                    onChange={() => setOkToText(!okToText)}
                    label="OK to text me"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    Allow admins to send text messages to this number.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Last updated: {formatDaysAgo(new Date(initialProfile.updatedAt))}
              </p>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Delete Profile Section - for testing */}
        <Card className="p-6 mt-6 border-red-200 dark:border-red-800">
          <h2 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">Danger Zone</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Delete your profile permanently. This action cannot be undone.
          </p>
          <Button
            variant="secondary"
            onClick={handleDelete}
            disabled={deleting}
            className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/30"
          >
            {deleting ? 'Deleting...' : 'Delete Profile'}
          </Button>
        </Card>
      </div>
    </Container>
  );
}
