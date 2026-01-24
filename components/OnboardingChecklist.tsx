'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { OnboardingStatus } from '@/types';

interface OnboardingChecklistProps extends OnboardingStatus {
  onOpenInviteModal: () => void;
}

interface ChecklistItemProps {
  completed: boolean;
  title: string;
  description: string;
  action?: React.ReactNode;
}

function ChecklistItem({ completed, title, description, action }: ChecklistItemProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 mt-0.5">
        {completed ? (
          <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
            <svg
              className="w-3.5 h-3.5 text-green-600 dark:text-green-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-500" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${completed ? 'text-gray-500 dark:text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}>
          {title}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
      </div>
      {action && !completed && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

export function OnboardingChecklist({
  hasInvitedFoster,
  hasSetAvailability,
  hasFosterInOrg,
  onOpenInviteModal,
}: OnboardingChecklistProps) {
  const allComplete = hasInvitedFoster && hasSetAvailability && hasFosterInOrg;

  // Hide the checklist if all items are complete
  if (allComplete) {
    return null;
  }

  return (
    <Card className="p-5 mb-6 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-100 dark:border-indigo-900">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
          <svg
            className="w-4 h-4 text-indigo-600 dark:text-indigo-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
            />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Getting Started</h2>
      </div>

      <div className="space-y-4">
        <ChecklistItem
          completed={hasInvitedFoster}
          title="Invite your first foster"
          description="Send an invite link to a foster in your network."
          action={
            <Button size="sm" onClick={onOpenInviteModal}>
              Invite
            </Button>
          }
        />

        <ChecklistItem
          completed={hasSetAvailability}
          title="Set your availability"
          description="Let your team know if you can take fosters too."
          action={
            <Link href="/profile">
              <Button size="sm" variant="secondary">
                Go to profile
              </Button>
            </Link>
          }
        />

        <ChecklistItem
          completed={hasFosterInOrg}
          title="See a foster on your board"
          description="Once a foster accepts an invite, they'll appear here."
        />
      </div>
    </Card>
  );
}
