import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'info' | 'success' | 'warning' | 'destructive';
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="alert"
        className={twMerge(
          clsx('relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-neutral-950 dark:[&>svg]:text-white', {
            'bg-neutral-50 text-neutral-800 border-neutral-200 dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-800': variant === 'default',
            'bg-info-light/30 text-info-dark border-info-light dark:bg-info-dark/10 dark:text-info/90 dark:border-info-dark': variant === 'info',
            'bg-success-light/30 text-success-dark border-success-light dark:bg-success-dark/10 dark:text-success/90 dark:border-success-dark': variant === 'success',
            'bg-warning-light/30 text-warning-dark border-warning-light dark:bg-warning-dark/10 dark:text-warning/90 dark:border-warning-dark': variant === 'warning',
            'bg-error-light/30 text-error-dark border-error-light dark:bg-error-dark/10 dark:text-error/90 dark:border-error-dark': variant === 'destructive',
          }),
          className
        )}
        {...props}
      />
    );
  }
);
Alert.displayName = 'Alert';

export const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h5
      ref={ref}
      className={twMerge('mb-1 font-semibold leading-none tracking-tight text-sm font-sans', className)}
      {...props}
    />
  )
);
AlertTitle.displayName = 'AlertTitle';

export const AlertDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={twMerge('text-xs [&_p]:leading-relaxed text-neutral-600 dark:text-neutral-400', className)}
      {...props}
    />
  )
);
AlertDescription.displayName = 'AlertDescription';
