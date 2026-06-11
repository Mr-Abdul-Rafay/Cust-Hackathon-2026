import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  indicatorClassName?: string;
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, indicatorClassName, ...props }, ref) => {
    // Clamp value between 0 and 100
    const clampedValue = Math.min(100, Math.max(0, value));

    return (
      <div
        ref={ref}
        className={twMerge(
          'relative h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800',
          className
        )}
        {...props}
      >
        <div
          className={twMerge(
            'h-full w-full flex-1 bg-primary-600 transition-all duration-500 ease-in-out dark:bg-primary-500',
            indicatorClassName
          )}
          style={{ transform: `translateX(-${100 - clampedValue}%)` }}
        />
      </div>
    );
  }
);

Progress.displayName = 'Progress';
