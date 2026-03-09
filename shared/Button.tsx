/**
 * SYNAPSE CORE - Button Component
 * Scientific Research Laboratory Management Platform
 */

import React from 'react';
import { Loader2 } from 'lucide-react';
import { classNames } from './utils';
import type { ButtonVariant, ButtonSize } from './types';

// ============================================================================
// TYPES
// ============================================================================

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button visual style variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Loading state - shows spinner and disables button */
  loading?: boolean;
  /** Icon to display before text */
  leftIcon?: React.ReactNode;
  /** Icon to display after text */
  rightIcon?: React.ReactNode;
  /** Full width button */
  fullWidth?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Button content */
  children: React.ReactNode;
}

// ============================================================================
// STYLE CONFIGURATIONS
// ============================================================================

const variantStyles: Record<ButtonVariant, string> = {
  primary: `
    bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6]
    text-[#0A0A0F]
    font-semibold
    hover:shadow-[0_0_25px_rgba(0,240,255,0.4)]
    hover:-translate-y-0.5
    active:translate-y-0
  `,
  secondary: `
    bg-gradient-to-r from-[#8B5CF6] to-[#FF006E]
    text-white
    font-semibold
    hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]
    hover:-translate-y-0.5
    active:translate-y-0
  `,
  danger: `
    bg-gradient-to-r from-[#EF4444] to-[#F87171]
    text-white
    font-semibold
    hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]
    hover:-translate-y-0.5
    active:translate-y-0
  `,
  ghost: `
    bg-transparent
    text-[#A1A1AA]
    border border-white/10
    hover:bg-white/5
    hover:text-white
    hover:border-white/20
  `,
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-md gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-lg gap-2',
  lg: 'px-6 py-3 text-base rounded-lg gap-2.5',
};

const iconSizeStyles: Record<ButtonSize, string> = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

// ============================================================================
// COMPONENT
// ============================================================================

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={classNames(
          // Base styles
          'inline-flex items-center justify-center',
          'transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0F]',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:shadow-none',
          // Variant styles
          variantStyles[variant],
          // Size styles
          sizeStyles[size],
          // Full width
          fullWidth && 'w-full',
          // Custom classes
          className
        )}
        {...props}
      >
        {loading && (
          <Loader2 
            className={classNames(
              'animate-spin',
              iconSizeStyles[size]
            )} 
          />
        )}
        
        {!loading && leftIcon && (
          <span className="flex-shrink-0">{leftIcon}</span>
        )}
        
        <span className="flex-shrink-0">{children}</span>
        
        {!loading && rightIcon && (
          <span className="flex-shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

// ============================================================================
// ICON BUTTON VARIANT
// ============================================================================

export interface IconButtonProps extends Omit<ButtonProps, 'leftIcon' | 'rightIcon' | 'children'> {
  /** Icon to display */
  icon: React.ReactNode;
  /** Accessible label for the button */
  'aria-label': string;
}

const iconButtonSizeStyles: Record<ButtonSize, string> = {
  sm: 'p-1.5',
  md: 'p-2',
  lg: 'p-2.5',
};

const iconButtonIconSizeStyles: Record<ButtonSize, string> = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = 'ghost',
      size = 'md',
      loading = false,
      icon,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={classNames(
          // Base styles
          'inline-flex items-center justify-center',
          'rounded-lg',
          'transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0F]',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:shadow-none',
          // Variant styles (modified for icon button)
          variant === 'primary' && 'bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6] text-[#0A0A0F] hover:shadow-[0_0_25px_rgba(0,240,255,0.4)]',
          variant === 'secondary' && 'bg-gradient-to-r from-[#8B5CF6] to-[#FF006E] text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]',
          variant === 'danger' && 'bg-gradient-to-r from-[#EF4444] to-[#F87171] text-white hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]',
          variant === 'ghost' && 'bg-transparent text-[#A1A1AA] hover:bg-white/5 hover:text-white',
          // Size styles
          iconButtonSizeStyles[size],
          // Custom classes
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 
            className={classNames(
              'animate-spin',
              iconButtonIconSizeStyles[size]
            )} 
          />
        ) : (
          <span className={iconButtonIconSizeStyles[size]}>{icon}</span>
        )}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

export default Button;
