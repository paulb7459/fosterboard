import { cn } from '@/lib/utils';
import { BadgeVariant } from '@/types';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        {
          'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300': variant === 'available',
          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': variant === 'unavailable',
          'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300': variant === 'stale',
          'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300': variant === 'species',
        },
        className
      )}
    >
      {children}
    </span>
  );
}
