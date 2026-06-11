import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, orientation = 'horizontal', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(
          clsx('shrink-0 bg-neutral-200 dark:bg-neutral-800', {
            'h-[1px] w-full': orientation === 'horizontal',
            'h-full w-[1px]': orientation === 'vertical',
          }),
          className
        )}
        {...props}
      />
    );
  }
);

Separator.displayName = 'Separator';
