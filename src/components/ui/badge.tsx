import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'outline';
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'primary', ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={twMerge(
          clsx(
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
            {
              'bg-primary-50 text-primary-700 border border-primary-200 dark:bg-primary-950 dark:text-primary-300 dark:border-primary-800': variant === 'primary',
              'bg-neutral-100 text-neutral-800 border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700': variant === 'secondary',
              'bg-success-light text-success-dark border border-emerald-200 dark:bg-success-dark/20 dark:text-success/90 dark:border-success-dark': variant === 'success',
              'bg-warning-light text-warning-dark border border-amber-200 dark:bg-warning-dark/20 dark:text-warning/90 dark:border-warning-dark': variant === 'warning',
              'bg-error-light text-error-dark border border-red-200 dark:bg-error-dark/20 dark:text-error/90 dark:border-error-dark': variant === 'destructive',
              'bg-info-light text-info-dark border border-blue-200 dark:bg-info-dark/20 dark:text-info/90 dark:border-info-dark': variant === 'info',
              'border border-neutral-300 text-neutral-600 bg-transparent dark:border-neutral-700 dark:text-neutral-400': variant === 'outline',
            },
            className
          )
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';
