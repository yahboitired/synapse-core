/**
 * SYNAPSE CORE - Badge Component
 * Scientific Research Laboratory Management Platform
 */

import React from 'react';
import { classNames } from './utils';
import type { BadgeVariant } from './types';

// ============================================================================
// TYPES
// ============================================================================

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Badge visual style variant */
  variant?: BadgeVariant;
  /** Enable pulsing animation for active states */
  pulse?: boolean;
  /** Badge size */
  size?: 'sm' | 'md' | 'lg';
  /** Show dot indicator before text */
  dot?: boolean;
  /** Dot color (defaults to variant color) */
  dotColor?: string;
  /** Optional icon to display */
  icon?: React.ReactNode;
  /** Badge content */
  children: React.ReactNode;
}

// ============================================================================
// STYLE CONFIGURATIONS
// ============================================================================

const variantStyles: Record<BadgeVariant, string> = {
  success: `
    bg-[#10B981]/15 
    text-[#10B981] 
    border-[#10B981]/30
  `,
  warning: `
    bg-[#F59E0B]/15 
    text-[#F59E0B] 
    border-[#F59E0B]/30
  `,
  error: `
    bg-[#EF4444]/15 
    text-[#EF4444] 
    border-[#EF4444]/30
  `,
  info: `
    bg-[#00F0FF]/15 
    text-[#00F0FF] 
    border-[#00F0FF]/30
  `,
  default: `
    bg-[#71717A]/15 
    text-[#A1A1AA] 
    border-[#71717A]/30
  `,
};

const variantDotColors: Record<BadgeVariant, string> = {
  success: 'bg-[#10B981]',
  warning: 'bg-[#F59E0B]',
  error: 'bg-[#EF4444]',
  info: 'bg-[#00F0FF]',
  default: 'bg-[#71717A]',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
  lg: 'px-3 py-1.5 text-sm gap-2',
};

const dotSizeStyles = {
  sm: 'w-1.5 h-1.5',
  md: 'w-2 h-2',
  lg: 'w-2.5 h-2.5',
};

// ============================================================================
// COMPONENT
// ============================================================================

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = 'default',
      pulse = false,
      size = 'md',
      dot = false,
      dotColor,
      icon,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const dotClassName = dotColor || variantDotColors[variant];

    return (
      <span
        ref={ref}
        className={classNames(
          // Base styles
          'inline-flex items-center',
          'font-medium',
          'rounded-full border',
          'transition-all duration-300',
          // Variant styles
          variantStyles[variant],
          // Size styles
          sizeStyles[size],
          // Custom classes
          className
        )}
        {...props}
      >
        {/* Pulsing Dot */}
        {dot && (
          <span
            className={classNames(
              'rounded-full flex-shrink-0',
              dotSizeStyles[size],
              dotClassName,
              pulse && 'animate-status-pulse'
            )}
          />
        )}

        {/* Icon */}
        {icon && (
          <span className="flex-shrink-0">{icon}</span>
        )}

        {/* Content */}
        <span>{children}</span>
      </span>
    );
  }
);

Badge.displayName = 'Badge';

// ============================================================================
// STATUS BADGE VARIANT
// ============================================================================

export type StatusType = 'online' | 'offline' | 'busy' | 'away' | 'maintenance' | 'error';

export interface StatusBadgeProps extends Omit<BadgeProps, 'variant' | 'children'> {
  /** Status type */
  status: StatusType;
  /** Status label (auto-generated if not provided) */
  label?: string;
}

const statusConfig: Record<StatusType, { variant: BadgeVariant; label: string; pulse: boolean }> = {
  online: { variant: 'success', label: 'Online', pulse: true },
  offline: { variant: 'default', label: 'Offline', pulse: false },
  busy: { variant: 'info', label: 'Busy', pulse: true },
  away: { variant: 'warning', label: 'Away', pulse: false },
  maintenance: { variant: 'warning', label: 'Maintenance', pulse: false },
  error: { variant: 'error', label: 'Error', pulse: true },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  ...props
}) => {
  const config = statusConfig[status];

  return (
    <Badge
      variant={config.variant}
      dot
      pulse={config.pulse}
      {...props}
    >
      {label || config.label}
    </Badge>
  );
};

// ============================================================================
// COUNT BADGE VARIANT
// ============================================================================

export interface CountBadgeProps extends Omit<BadgeProps, 'children'> {
  /** Count value */
  count: number;
  /** Maximum count to display (shows "max+" if exceeded) */
  max?: number;
  /** Show even when count is 0 */
  showZero?: boolean;
}

export const CountBadge: React.FC<CountBadgeProps> = ({
  count,
  max = 99,
  showZero = false,
  variant = 'error',
  size = 'sm',
  ...props
}) => {
  if (count === 0 && !showZero) return null;

  const displayCount = count > max ? `${max}+` : count.toString();

  return (
    <Badge
      variant={variant}
      size={size}
      className="min-w-[1.5rem] justify-center font-semibold"
      {...props}
    >
      {displayCount}
    </Badge>
  );
};

// ============================================================================
// PRIORITY BADGE VARIANT
// ============================================================================

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface PriorityBadgeProps extends Omit<BadgeProps, 'variant' | 'children'> {
  /** Priority level */
  priority: PriorityLevel;
}

const priorityConfig: Record<PriorityLevel, { variant: BadgeVariant; label: string }> = {
  low: { variant: 'success', label: 'Low' },
  medium: { variant: 'warning', label: 'Medium' },
  high: { variant: 'error', label: 'High' },
  critical: { variant: 'error', label: 'Critical' },
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  ...props
}) => {
  const config = priorityConfig[priority];

  return (
    <Badge
      variant={config.variant}
      {...props}
    >
      {config.label}
    </Badge>
  );
};

export default Badge;
