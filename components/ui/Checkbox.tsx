import { cn } from '@/lib/utils';
import { InputHTMLAttributes, forwardRef } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    return (
      <label htmlFor={id} className="flex items-center gap-3 cursor-pointer min-h-[44px] py-1">
        <input
          ref={ref}
          type="checkbox"
          id={id}
          className={cn(
            'w-5 h-5 text-indigo-600 bg-white border-gray-300 rounded flex-shrink-0',
            'dark:bg-gray-800 dark:border-gray-600',
            'focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            className
          )}
          {...props}
        />
        {label && <span className="text-base text-gray-900 dark:text-gray-100">{label}</span>}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
