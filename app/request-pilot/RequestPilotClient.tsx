'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { submitLead } from '@/lib/actions/leads';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export function RequestPilotClient() {
  const [formState, setFormState] = useState<FormState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    orgName: '',
    contactName: '',
    email: '',
    fosterCount: '',
    notes: '',
    website: '', // Honeypot
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('submitting');
    setError(null);

    const result = await submitLead(formData);

    if (result.error) {
      setError(result.error);
      setFormState('error');
    } else {
      setFormState('success');
    }
  };

  if (formState === 'success') {
    return (
      <Card className="p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Thanks for your interest!</h2>
        <p className="text-gray-600">We&apos;ll reach out within 24 hours to get you started.</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <svg
              className="w-5 h-5 text-red-600 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        <div>
          <Label htmlFor="orgName" required>
            Organization name
          </Label>
          <Input
            id="orgName"
            type="text"
            placeholder="Happy Tails Rescue"
            value={formData.orgName}
            onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
            disabled={formState === 'submitting'}
          />
        </div>

        <div>
          <Label htmlFor="contactName">Your name</Label>
          <Input
            id="contactName"
            type="text"
            placeholder="Jane Smith"
            value={formData.contactName}
            onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
            disabled={formState === 'submitting'}
          />
        </div>

        <div>
          <Label htmlFor="email" required>
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="jane@happytails.org"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={formState === 'submitting'}
          />
        </div>

        <div>
          <Label htmlFor="fosterCount">Approx. number of fosters</Label>
          <Input
            id="fosterCount"
            type="number"
            min="0"
            placeholder="25"
            value={formData.fosterCount}
            onChange={(e) => setFormData({ ...formData, fosterCount: e.target.value })}
            disabled={formState === 'submitting'}
          />
        </div>

        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            placeholder="Tell us about your organization or any specific needs..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            disabled={formState === 'submitting'}
            rows={3}
          />
        </div>

        {/* Honeypot field - hidden from users but bots will fill it */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            type="text"
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          />
        </div>

        <Button type="submit" className="w-full" disabled={formState === 'submitting'}>
          {formState === 'submitting' ? 'Submitting...' : 'Request a pilot'}
        </Button>
      </form>
    </Card>
  );
}
