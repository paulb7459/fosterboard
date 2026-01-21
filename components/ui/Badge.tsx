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
          'bg-green-100 text-green-800': variant === 'available',
          'bg-gray-100 text-gray-800': variant === 'unavailable',
          'bg-orange-100 text-orange-800': variant === 'stale',
          'bg-blue-100 text-blue-800': variant === 'species',
        },
        className
      )}
    >
      {children}
    </span>
  );
}
