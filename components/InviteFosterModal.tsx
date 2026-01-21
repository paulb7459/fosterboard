'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { createInvite } from '@/lib/actions/invite';

interface InviteFosterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteFosterModal({ isOpen, onClose }: InviteFosterModalProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await createInvite(email);
      if (result.error) {
        setError(result.error);
      } else if (result.inviteLink) {
        setInviteLink(result.inviteLink);
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setError(null);
    setInviteLink(null);
    onClose();
  };

  const copyToClipboard = () => {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleClose}
      />
      <Card className="relative z-10 w-full max-w-md mx-4 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          {inviteLink ? 'Invite Created' : 'Invite a Foster'}
        </h2>

        {inviteLink ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Share this link with the foster to invite them to your organization:
            </p>
            <div className="p-3 bg-gray-50 rounded-md border border-gray-200">
              <code className="text-sm text-gray-800 break-all">{inviteLink}</code>
            </div>
            <div className="flex gap-2">
              <Button onClick={copyToClipboard} className="flex-1">
                Copy Link
              </Button>
              <Button variant="secondary" onClick={handleClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="invite-email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Foster&apos;s email
              </label>
              <input
                type="email"
                id="invite-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="foster@example.com"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? 'Creating...' : 'Create Invite'}
              </Button>
              <Button type="button" variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
