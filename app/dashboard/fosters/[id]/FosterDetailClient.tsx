'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { FosterDetail } from '@/types';
import { formatDaysAgo, capitalizeFirst, isStale } from '@/lib/utils';
import { updateAdminNotes } from '@/lib/actions/foster';

interface FosterDetailClientProps {
  foster: FosterDetail;
}

// Sanitize phone number for tel: and sms: links
function sanitizePhone(phone: string): string {
  return phone.replace(/[\s\-\(\)\.]/g, '');
}

export function FosterDetailClient({ foster }: FosterDetailClientProps) {
  const [adminNotes, setAdminNotes] = useState(foster.admin_notes || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const availabilityUpdatedAt = new Date(foster.availability_updated_at);
  const profileUpdatedAt = new Date(foster.profile_updated_at);
  const stale = isStale(availabilityUpdatedAt);

  const handleSaveNotes = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const result = await updateAdminNotes(foster.user_id, adminNotes);
      if (result.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({ type: 'success', text: 'Admin notes saved!' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save notes' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container className="py-8">
      {/* Back Button */}
      <Link
        href="/dashboard"
        className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-6 transition-colors"
      >
        <svg
          className="w-4 h-4 mr-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back to Board
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {foster.full_name}
          </h1>
          <div className="flex gap-1">
            {stale && <Badge variant="stale">Stale</Badge>}
            <Badge variant={foster.is_available ? 'available' : 'unavailable'}>
              {foster.is_available ? 'Available' : 'Not Available'}
            </Badge>
          </div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Availability last updated: {formatDaysAgo(availabilityUpdatedAt)}
        </p>
      </div>

      {/* Two Column Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - Foster Info */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Contact & Basics
          </h2>

          <div className="space-y-4">
            {/* Email with Action */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0 flex-1">
                <Label className="text-gray-600 dark:text-gray-400 text-sm">
                  Email
                </Label>
                <p className="text-gray-900 dark:text-white mt-1 truncate">
                  {foster.email || (
                    <span className="text-gray-500 dark:text-gray-500 italic">
                      Not available
                    </span>
                  )}
                </p>
              </div>
              {foster.email && (
                <a
                  href={`mailto:${foster.email}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors min-h-[44px] w-full sm:w-auto"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Email
                </a>
              )}
            </div>

            {/* Phone with Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0 flex-1">
                <Label className="text-gray-600 dark:text-gray-400 text-sm">
                  Phone
                </Label>
                <p className="text-gray-900 dark:text-white mt-1">
                  {foster.phone || (
                    <span className="text-gray-500 dark:text-gray-500 italic">
                      Not provided
                    </span>
                  )}
                </p>
              </div>
              {foster.phone && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <a
                    href={`tel:${sanitizePhone(foster.phone)}`}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors min-h-[44px] flex-1 sm:flex-none"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Call
                  </a>
                  {foster.ok_to_text ? (
                    <a
                      href={`sms:${sanitizePhone(foster.phone)}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors min-h-[44px] flex-1 sm:flex-none"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      Text
                    </a>
                  ) : (
                    <span className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 italic px-2">
                      Texting not enabled
                    </span>
                  )}
                </div>
              )}
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            {/* Species */}
            <div>
              <Label className="text-gray-600 dark:text-gray-400 text-sm">
                Species Supported
              </Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {foster.species.length > 0 ? (
                  foster.species.map((s) => (
                    <Badge key={s} variant="species">
                      {capitalizeFirst(s)}
                    </Badge>
                  ))
                ) : (
                  <span className="text-gray-500 dark:text-gray-500">
                    Not specified
                  </span>
                )}
              </div>
            </div>

            {/* Capacity */}
            <div>
              <Label className="text-gray-600 dark:text-gray-400 text-sm">
                Capacity
              </Label>
              <p className="text-gray-900 dark:text-white mt-1">
                {foster.capacity} spot{foster.capacity !== 1 ? 's' : ''}
              </p>
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            {/* Foster Notes */}
            <div>
              <Label className="text-gray-600 dark:text-gray-400 text-sm">
                Notes from Foster
              </Label>
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap mt-1">
                {foster.notes || (
                  <span className="text-gray-500 dark:text-gray-500 italic">
                    No notes provided
                  </span>
                )}
              </p>
            </div>
          </div>
        </Card>

        {/* Right Column - Admin Section */}
        <div className="space-y-6">
          {/* Admin Notes */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Admin Notes
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Private notes only visible to admins.
            </p>

            {message && (
              <div
                className={`p-3 text-sm rounded-md border mb-4 ${
                  message.type === 'success'
                    ? 'text-green-700 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-900/30 dark:border-green-800'
                    : 'text-red-700 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-900/30 dark:border-red-800'
                }`}
              >
                {message.text}
              </div>
            )}

            <Textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add private notes about this foster..."
              rows={4}
            />

            <div className="mt-4 flex justify-end">
              <Button onClick={handleSaveNotes} disabled={saving}>
                {saving ? 'Saving...' : 'Save Notes'}
              </Button>
            </div>
          </Card>

          {/* Activity Summary */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Activity Summary
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Availability last updated
                </span>
                <span
                  className={
                    stale
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-gray-900 dark:text-white'
                  }
                >
                  {formatDaysAgo(availabilityUpdatedAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Profile last updated
                </span>
                <span className="text-gray-900 dark:text-white">
                  {formatDaysAgo(profileUpdatedAt)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Container>
  );
}
