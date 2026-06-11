import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'destructive' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={twMerge(
          clsx(
            'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
            {
              // Variants
              'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-sm': variant === 'primary',
              'bg-neutral-100 text-neutral-800 hover:bg-neutral-200 active:bg-neutral-300': variant === 'secondary',
              'border border-neutral-300 bg-transparent text-neutral-700 hover:bg-neutral-50 active:bg-neutral-100': variant === 'outline',
              'bg-success text-white hover:bg-success-dark active:bg-emerald-800 shadow-sm': variant === 'success',
              'bg-error text-white hover:bg-error-dark active:bg-red-800 shadow-sm': variant === 'destructive',
              'bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900': variant === 'ghost',
              
              // Sizes
              'px-3 py-1.5 text-xs': size === 'sm',
              'px-4 py-2 text-sm': size === 'md',
              'px-5 py-2.5 text-base': size === 'lg',
              'p-2': size === 'icon',
            },
            className
          )
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
