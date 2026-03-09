/**
 * SYNAPSE CORE - Card Component
 * Scientific Research Laboratory Management Platform
 */

import React from 'react';
import { classNames } from './utils';

// ============================================================================
// TYPES
// ============================================================================

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Card content */
  children: React.ReactNode;
  /** Optional card title */
  title?: React.ReactNode;
  /** Optional card subtitle */
  subtitle?: React.ReactNode;
  /** Optional header actions (buttons, links, etc.) */
  headerActions?: React.ReactNode;
  /** Optional footer content */
  footer?: React.ReactNode;
  /** Enable hover lift animation */
  hoverable?: boolean;
  /** Enable gradient border effect */
  gradientBorder?: boolean;
  /** Reduce padding for compact view */
  compact?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Header className */
  headerClassName?: string;
  /** Body className */
  bodyClassName?: string;
  /** Footer className */
  footerClassName?: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      title,
      subtitle,
      headerActions,
      footer,
      hoverable = true,
      gradientBorder = false,
      compact = false,
      className,
      headerClassName,
      bodyClassName,
      footerClassName,
      ...props
    },
    ref
  ) => {
    const hasHeader = title || subtitle || headerActions;

    return (
      <div
        ref={ref}
        className={classNames(
          // Base glass card styles
          'relative overflow-hidden',
          'bg-[#12121A]/80 backdrop-blur-xl',
          'border border-white/10',
          'rounded-xl',
          'shadow-[0_4px_24px_rgba(0,0,0,0.4)]',
          // Hover effects
          hoverable && [
            'transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
            'hover:-translate-y-1',
            'hover:shadow-[0_8px_32px_rgba(0,0,0,0.5)]',
            'hover:border-[#00F0FF]/20',
          ],
          // Gradient border effect
          gradientBorder && 'before-gradient-border',
          // Custom classes
          className
        )}
        {...props}
      >
        {/* Gradient Border Overlay */}
        {gradientBorder && (
          <div 
            className="absolute inset-0 rounded-xl p-[1px] pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, rgba(0,240,255,0.5), rgba(139,92,246,0.5))',
              mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              maskComposite: 'xor',
              WebkitMaskComposite: 'xor',
            }}
          />
        )}

        {/* Card Header */}
        {hasHeader && (
          <div
            className={classNames(
              'flex items-start justify-between gap-4',
              'border-b border-white/5',
              compact ? 'px-4 py-3' : 'px-6 py-4',
              headerClassName
            )}
          >
            <div className="flex-1 min-w-0">
              {title && (
                <h3 className={classNames(
                  'font-semibold text-white truncate',
                  compact ? 'text-base' : 'text-lg'
                )}>
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className={classNames(
                  'text-[#A1A1AA] truncate',
                  compact ? 'text-xs mt-0.5' : 'text-sm mt-1'
                )}>
                  {subtitle}
                </p>
              )}
            </div>
            {headerActions && (
              <div className="flex items-center gap-2 flex-shrink-0">
                {headerActions}
              </div>
            )}
          </div>
        )}

        {/* Card Body */}
        <div
          className={classNames(
            compact ? 'p-4' : 'p-6',
            bodyClassName
          )}
        >
          {children}
        </div>

        {/* Card Footer */}
        {footer && (
          <div
            className={classNames(
              'border-t border-white/5',
              compact ? 'px-4 py-3' : 'px-6 py-4',
              footerClassName
            )}
          >
            {footer}
          </div>
        )}
      </div>
    );
  }
);

Card.displayName = 'Card';

// ============================================================================
// STAT CARD VARIANT
// ============================================================================

export interface StatCardProps extends Omit<CardProps, 'title' | 'subtitle'> {
  /** Stat label */
  label: string;
  /** Stat value */
  value: string | number;
  /** Optional unit suffix */
  unit?: string;
  /** Change indicator (positive/negative number) */
  change?: number;
  /** Change label (e.g., "vs last week") */
  changeLabel?: string;
  /** Icon to display */
  icon?: React.ReactNode;
  /** Icon background color */
  iconBgColor?: string;
  /** Loading state */
  loading?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  unit,
  change,
  changeLabel = 'vs last period',
  icon,
  iconBgColor = 'bg-[#00F0FF]/10',
  loading = false,
  className,
  ...props
}) => {
  const isPositiveChange = change !== undefined && change >= 0;
  const isNegativeChange = change !== undefined && change < 0;

  return (
    <Card
      hoverable
      compact
      className={className}
      {...props}
    >
      <div className="flex items-start justify-between">
        {/* Left: Icon */}
        {icon && (
          <div className={classNames(
            'flex items-center justify-center',
            'w-10 h-10 rounded-lg',
            iconBgColor
          )}>
            <span className="text-[#00F0FF]">{icon}</span>
          </div>
        )}

        {/* Right: Change indicator */}
        {change !== undefined && (
          <div className={classNames(
            'flex items-center gap-1 text-xs font-medium',
            isPositiveChange && 'text-[#10B981]',
            isNegativeChange && 'text-[#EF4444]'
          )}>
            <span>
              {isPositiveChange ? '+' : ''}
              {change}%
            </span>
          </div>
        )}
      </div>

      {/* Value */}
      <div className="mt-4">
        {loading ? (
          <div className="h-8 w-24 bg-white/5 rounded animate-pulse" />
        ) : (
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-white">
              {value}
            </span>
            {unit && (
              <span className="text-sm text-[#A1A1AA]">{unit}</span>
            )}
          </div>
        )}
      </div>

      {/* Label */}
      <p className="mt-1 text-sm text-[#A1A1AA]">{label}</p>

      {/* Change label */}
      {change !== undefined && (
        <p className="mt-2 text-xs text-[#71717A]">{changeLabel}</p>
      )}
    </Card>
  );
};

// ============================================================================
// INFO CARD VARIANT
// ============================================================================

export interface InfoCardProps extends Omit<CardProps, 'title' | 'subtitle'> {
  /** Info title */
  title: string;
  /** Info description */
  description?: string;
  /** Icon to display */
  icon?: React.ReactNode;
  /** Variant style */
  variant?: 'default' | 'info' | 'success' | 'warning' | 'error';
}

const variantIconColors: Record<string, string> = {
  default: 'text-[#00F0FF] bg-[#00F0FF]/10',
  info: 'text-[#00F0FF] bg-[#00F0FF]/10',
  success: 'text-[#10B981] bg-[#10B981]/10',
  warning: 'text-[#F59E0B] bg-[#F59E0B]/10',
  error: 'text-[#EF4444] bg-[#EF4444]/10',
};

export const InfoCard: React.FC<InfoCardProps> = ({
  title,
  description,
  icon,
  variant = 'default',
  className,
  ...props
}) => {
  return (
    <Card
      hoverable={false}
      compact
      className={className}
      {...props}
    >
      <div className="flex items-start gap-4">
        {icon && (
          <div className={classNames(
            'flex items-center justify-center',
            'w-10 h-10 rounded-lg flex-shrink-0',
            variantIconColors[variant]
          )}>
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-white">{title}</h4>
          {description && (
            <p className="mt-1 text-sm text-[#A1A1AA] line-clamp-2">
              {description}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default Card;
