/**
 * SYNAPSE CORE - Input Component
 * Scientific Research Laboratory Management Platform
 */

import React, { forwardRef } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { classNames } from './utils';

// ============================================================================
// TYPES
// ============================================================================

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Input label */
  label?: string;
  /** Helper text displayed below input */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Input size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Left icon or element */
  leftElement?: React.ReactNode;
  /** Right icon or element */
  rightElement?: React.ReactNode;
  /** Full width input */
  fullWidth?: boolean;
  /** Additional CSS classes for container */
  containerClassName?: string;
  /** Additional CSS classes for input */
  inputClassName?: string;
  /** Additional CSS classes for label */
  labelClassName?: string;
}

// ============================================================================
// STYLE CONFIGURATIONS
// ============================================================================

const sizeStyles = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-13 px-5 text-base',
};

const iconSizeStyles = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-5 h-5',
};

// ============================================================================
// COMPONENT
// ============================================================================

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      size = 'md',
      leftElement,
      rightElement,
      fullWidth = true,
      type = 'text',
      disabled,
      containerClassName,
      inputClassName,
      labelClassName,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const inputId = id || `input-${React.useId()}`;
    const hasError = !!error;
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className={classNames(fullWidth && 'w-full', containerClassName)}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={classNames(
              'block text-sm font-medium text-[#A1A1AA] mb-2',
              disabled && 'opacity-50',
              labelClassName
            )}
          >
            {label}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Element */}
          {leftElement && (
            <div className={classNames(
              'absolute left-3 top-1/2 -translate-y-1/2',
              'text-[#71717A] pointer-events-none',
              iconSizeStyles[size]
            )}>
              {leftElement}
            </div>
          )}

          {/* Input */}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            disabled={disabled}
            className={classNames(
              // Base styles
              'w-full bg-[#1A1A24]',
              'border rounded-lg',
              'text-white placeholder-[#71717A]',
              'transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
              // Size styles
              sizeStyles[size],
              // Padding adjustments for icons
              leftElement && 'pl-10',
              (rightElement || isPassword) && 'pr-10',
              // Border styles
              hasError
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20'
                : 'border-white/10 focus:border-[#00F0FF] focus:ring-2 focus:ring-[#00F0FF]/20',
              // Disabled state
              disabled && 'opacity-50 cursor-not-allowed bg-white/5',
              // Focus styles
              'focus:outline-none',
              // Custom classes
              inputClassName,
              className
            )}
            {...props}
          />

          {/* Right Element or Password Toggle */}
          {(rightElement || isPassword) && (
            <div className={classNames(
              'absolute right-3 top-1/2 -translate-y-1/2',
              'flex items-center',
              iconSizeStyles[size]
            )}>
              {isPassword ? (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#71717A] hover:text-[#A1A1AA] transition-colors focus:outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              ) : (
                <span className="text-[#71717A]">{rightElement}</span>
              )}
            </div>
          )}
        </div>

        {/* Helper Text or Error */}
        {(helperText || error) && (
          <div className="mt-2 flex items-start gap-1.5">
            {error && (
              <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0 mt-0.5" />
            )}
            <p className={classNames(
              'text-sm',
              error ? 'text-[#EF4444]' : 'text-[#71717A]'
            )}>
              {error || helperText}
            </p>
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// ============================================================================
// TEXTAREA COMPONENT
// ============================================================================

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  /** Textarea label */
  label?: string;
  /** Helper text displayed below textarea */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Number of visible rows */
  rows?: number;
  /** Full width textarea */
  fullWidth?: boolean;
  /** Additional CSS classes for container */
  containerClassName?: string;
  /** Additional CSS classes for textarea */
  textareaClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      helperText,
      error,
      rows = 4,
      fullWidth = true,
      disabled,
      containerClassName,
      textareaClassName,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = id || `textarea-${React.useId()}`;
    const hasError = !!error;

    return (
      <div className={classNames(fullWidth && 'w-full', containerClassName)}>
        {/* Label */}
        {label && (
          <label
            htmlFor={textareaId}
            className={classNames(
              'block text-sm font-medium text-[#A1A1AA] mb-2',
              disabled && 'opacity-50'
            )}
          >
            {label}
          </label>
        )}

        {/* Textarea */}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          disabled={disabled}
          className={classNames(
            // Base styles
            'w-full bg-[#1A1A24]',
            'border rounded-lg',
            'text-white placeholder-[#71717A]',
            'px-4 py-3',
            'resize-y min-h-[100px]',
            'transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
            // Border styles
            hasError
              ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20'
              : 'border-white/10 focus:border-[#00F0FF] focus:ring-2 focus:ring-[#00F0FF]/20',
            // Disabled state
            disabled && 'opacity-50 cursor-not-allowed bg-white/5',
            // Focus styles
            'focus:outline-none',
            // Custom classes
            textareaClassName,
            className
          )}
          {...props}
        />

        {/* Helper Text or Error */}
        {(helperText || error) && (
          <div className="mt-2 flex items-start gap-1.5">
            {error && (
              <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0 mt-0.5" />
            )}
            <p className={classNames(
              'text-sm',
              error ? 'text-[#EF4444]' : 'text-[#71717A]'
            )}>
              {error || helperText}
            </p>
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

// ============================================================================
// SELECT COMPONENT
// ============================================================================

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Select label */
  label?: string;
  /** Helper text displayed below select */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Select size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Available options */
  options: SelectOption[];
  /** Placeholder text */
  placeholder?: string;
  /** Full width select */
  fullWidth?: boolean;
  /** Additional CSS classes for container */
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helperText,
      error,
      size = 'md',
      options,
      placeholder,
      fullWidth = true,
      disabled,
      containerClassName,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || `select-${React.useId()}`;
    const hasError = !!error;

    const sizeStyles = {
      sm: 'h-9 px-3 text-sm',
      md: 'h-11 px-4 text-sm',
      lg: 'h-13 px-5 text-base',
    };

    return (
      <div className={classNames(fullWidth && 'w-full', containerClassName)}>
        {/* Label */}
        {label && (
          <label
            htmlFor={selectId}
            className={classNames(
              'block text-sm font-medium text-[#A1A1AA] mb-2',
              disabled && 'opacity-50'
            )}
          >
            {label}
          </label>
        )}

        {/* Select */}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            className={classNames(
              // Base styles
              'w-full bg-[#1A1A24] appearance-none',
              'border rounded-lg',
              'text-white',
              'transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
              // Size styles
              sizeStyles[size],
              // Padding for arrow
              'pr-10',
              // Border styles
              hasError
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20'
                : 'border-white/10 focus:border-[#00F0FF] focus:ring-2 focus:ring-[#00F0FF]/20',
              // Disabled state
              disabled && 'opacity-50 cursor-not-allowed bg-white/5',
              // Focus styles
              'focus:outline-none',
              // Custom classes
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option 
                key={option.value} 
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>

          {/* Custom Arrow */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg
              className="w-5 h-5 text-[#71717A]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {/* Helper Text or Error */}
        {(helperText || error) && (
          <div className="mt-2 flex items-start gap-1.5">
            {error && (
              <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0 mt-0.5" />
            )}
            <p className={classNames(
              'text-sm',
              error ? 'text-[#EF4444]' : 'text-[#71717A]'
            )}>
              {error || helperText}
            </p>
          </div>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Input;
