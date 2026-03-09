/**
 * SYNAPSE CORE - Status Indicator Component
 * Scientific Research Laboratory Management Platform
 */

import React from 'react';
import { classNames } from './utils';
import type { StatusType } from './types';

// ============================================================================
// TYPES
// ============================================================================

export interface StatusIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current status */
  status: StatusType;
  /** Size of the indicator dot */
  size?: 'sm' | 'md' | 'lg';
  /** Show status label text */
  showLabel?: boolean;
  /** Custom label text (auto-generated if not provided) */
  label?: string;
  /** Label position relative to dot */
  labelPosition?: 'left' | 'right';
  /** Enable pulsing animation */
  pulse?: boolean;
  /** Pulse animation intensity */
  pulseIntensity?: 'subtle' | 'normal' | 'strong';
  /** Custom colors (overrides default) */
  colors?: {
    dot?: string;
    glow?: string;
  };
}

// ============================================================================
// STATUS CONFIGURATIONS
// ============================================================================

interface StatusConfig {
  label: string;
  dotColor: string;
  glowColor: string;
  pulse: boolean;
}

const statusConfigs: Record<StatusType, StatusConfig> = {
  active: {
    label: 'Active',
    dotColor: 'bg-[#10B981]',
    glowColor: 'shadow-[#10B981]',
    pulse: true,
  },
  inactive: {
    label: 'Inactive',
    dotColor: 'bg-[#71717A]',
    glowColor: 'shadow-[#71717A]',
    pulse: false,
  },
  warning: {
    label: 'Warning',
    dotColor: 'bg-[#F59E0B]',
    glowColor: 'shadow-[#F59E0B]',
    pulse: true,
  },
  error: {
    label: 'Error',
    dotColor: 'bg-[#EF4444]',
    glowColor: 'shadow-[#EF4444]',
    pulse: true,
  },
};

const sizeStyles = {
  sm: {
    dot: 'w-2 h-2',
    glow: 'shadow-[0_0_6px]',
    text: 'text-xs',
  },
  md: {
    dot: 'w-3 h-3',
    glow: 'shadow-[0_0_10px]',
    text: 'text-sm',
  },
  lg: {
    dot: 'w-4 h-4',
    glow: 'shadow-[0_0_14px]',
    text: 'text-base',
  },
};

const pulseIntensityStyles = {
  subtle: 'animate-pulse',
  normal: 'animate-status-pulse',
  strong: 'animate-status-pulse-strong',
};

// ============================================================================
// COMPONENT
// ============================================================================

export const StatusIndicator = React.forwardRef<HTMLDivElement, StatusIndicatorProps>(
  (
    {
      status,
      size = 'md',
      showLabel = false,
      label,
      labelPosition = 'right',
      pulse: forcePulse,
      pulseIntensity = 'normal',
      colors,
      className,
      ...props
    },
    ref
  ) => {
    const config = statusConfigs[status];
    const shouldPulse = forcePulse !== undefined ? forcePulse : config.pulse;
    const sizeConfig = sizeStyles[size];
    const displayLabel = label || config.label;

    const dotElement = (
      <span
        className={classNames(
          'inline-block rounded-full flex-shrink-0',
          sizeConfig.dot,
          colors?.dot || config.dotColor,
          shouldPulse && pulseIntensityStyles[pulseIntensity],
          shouldPulse && sizeConfig.glow,
          shouldPulse && (colors?.glow || config.glowColor)
        )}
      />
    );

    return (
      <div
        ref={ref}
        className={classNames(
          'inline-flex items-center gap-2',
          className
        )}
        {...props}
      >
        {labelPosition === 'left' && showLabel && (
          <span className={classNames('text-[#A1A1AA]', sizeConfig.text)}>
            {displayLabel}
          </span>
        )}
        
        {dotElement}
        
        {labelPosition === 'right' && showLabel && (
          <span className={classNames('text-[#A1A1AA]', sizeConfig.text)}>
            {displayLabel}
          </span>
        )}
      </div>
    );
  }
);

StatusIndicator.displayName = 'StatusIndicator';

// ============================================================================
// DEVICE STATUS INDICATOR
// ============================================================================

export type DeviceStatus = 
  | 'online' 
  | 'offline' 
  | 'maintenance' 
  | 'error' 
  | 'busy' 
  | 'standby';

export interface DeviceStatusIndicatorProps 
  extends Omit<StatusIndicatorProps, 'status'> {
  /** Device status */
  status: DeviceStatus;
}

const deviceStatusConfigs: Record<DeviceStatus, StatusConfig> = {
  online: {
    label: 'Online',
    dotColor: 'bg-[#10B981]',
    glowColor: 'shadow-[#10B981]',
    pulse: true,
  },
  offline: {
    label: 'Offline',
    dotColor: 'bg-[#71717A]',
    glowColor: 'shadow-[#71717A]',
    pulse: false,
  },
  maintenance: {
    label: 'Maintenance',
    dotColor: 'bg-[#F59E0B]',
    glowColor: 'shadow-[#F59E0B]',
    pulse: false,
  },
  error: {
    label: 'Error',
    dotColor: 'bg-[#EF4444]',
    glowColor: 'shadow-[#EF4444]',
    pulse: true,
  },
  busy: {
    label: 'Busy',
    dotColor: 'bg-[#00F0FF]',
    glowColor: 'shadow-[#00F0FF]',
    pulse: true,
  },
  standby: {
    label: 'Standby',
    dotColor: 'bg-[#8B5CF6]',
    glowColor: 'shadow-[#8B5CF6]',
    pulse: false,
  },
};

export const DeviceStatusIndicator: React.FC<DeviceStatusIndicatorProps> = ({
  status,
  label,
  ...props
}) => {
  const config = deviceStatusConfigs[status];

  // Map device status to base status type
  const baseStatusMap: Record<DeviceStatus, StatusType> = {
    online: 'active',
    offline: 'inactive',
    maintenance: 'warning',
    error: 'error',
    busy: 'active',
    standby: 'inactive',
  };

  return (
    <StatusIndicator
      status={baseStatusMap[status]}
      label={label || config.label}
      colors={{
        dot: config.dotColor,
        glow: config.glowColor,
      }}
      pulse={config.pulse}
      {...props}
    />
  );
};

// ============================================================================
// CONNECTION STATUS INDICATOR
// ============================================================================

export interface ConnectionStatusIndicatorProps 
  extends Omit<StatusIndicatorProps, 'status'> {
  /** Connection status */
  connected: boolean;
  /** Custom labels */
  labels?: {
    connected?: string;
    disconnected?: string;
  };
}

export const ConnectionStatusIndicator: React.FC<ConnectionStatusIndicatorProps> = ({
  connected,
  labels,
  ...props
}) => {
  return (
    <StatusIndicator
      status={connected ? 'active' : 'inactive'}
      label={connected 
        ? (labels?.connected || 'Connected') 
        : (labels?.disconnected || 'Disconnected')
      }
      pulse={connected}
      {...props}
    />
  );
};

// ============================================================================
// ACTIVITY PULSE INDICATOR
// ============================================================================

export interface ActivityPulseProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Pulse color */
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  /** Pulse size */
  size?: 'sm' | 'md' | 'lg';
  /** Activity intensity (affects pulse speed) */
  intensity?: 'low' | 'medium' | 'high';
}

const activityColorMap = {
  primary: 'bg-[#00F0FF]',
  success: 'bg-[#10B981]',
  warning: 'bg-[#F59E0B]',
  error: 'bg-[#EF4444]',
  info: 'bg-[#8B5CF6]',
};

const activitySizeMap = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-6 h-6',
};

const activityIntensityMap = {
  low: 'animate-pulse',
  medium: 'animate-status-pulse',
  high: 'animate-ping',
};

export const ActivityPulse: React.FC<ActivityPulseProps> = ({
  color = 'primary',
  size = 'md',
  intensity = 'medium',
  className,
  ...props
}) => {
  return (
    <span
      className={classNames(
        'inline-flex relative',
        className
      )}
      {...props}
    >
      {/* Static dot */}
      <span className={classNames(
        'relative inline-flex rounded-full',
        activitySizeMap[size],
        activityColorMap[color]
      )} />
      
      {/* Pulsing ring */}
      <span
        className={classNames(
          'absolute inline-flex h-full w-full rounded-full opacity-75',
          activityColorMap[color],
          activityIntensityMap[intensity]
        )}
      />
    </span>
  );
};

// ============================================================================
// PROGRESS STATUS INDICATOR
// ============================================================================

export interface ProgressStatusProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current progress value (0-100) */
  progress: number;
  /** Status based on progress */
  status?: 'pending' | 'in-progress' | 'complete' | 'error';
  /** Show percentage text */
  showPercentage?: boolean;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
}

export const ProgressStatus: React.FC<ProgressStatusProps> = ({
  progress,
  status,
  showPercentage = true,
  size = 'md',
  className,
  ...props
}) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));
  
  // Determine status from progress if not provided
  const derivedStatus = status || (
    clampedProgress === 0 ? 'pending' :
    clampedProgress === 100 ? 'complete' :
    'in-progress'
  );

  const statusColors = {
    pending: 'bg-[#71717A]',
    'in-progress': 'bg-[#00F0FF]',
    complete: 'bg-[#10B981]',
    error: 'bg-[#EF4444]',
  };

  const sizeMap = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  return (
    <div className={classNames('w-full', className)} {...props}>
      <div className="flex items-center justify-between mb-1">
        <StatusIndicator
          status={
            derivedStatus === 'complete' ? 'active' :
            derivedStatus === 'error' ? 'error' :
            derivedStatus === 'in-progress' ? 'active' :
            'inactive'
          }
          size={size === 'lg' ? 'md' : 'sm'}
          showLabel
          label={
            derivedStatus === 'complete' ? 'Complete' :
            derivedStatus === 'error' ? 'Failed' :
            derivedStatus === 'in-progress' ? 'In Progress' :
            'Pending'
          }
        />
        {showPercentage && (
          <span className="text-sm text-[#A1A1AA]">
            {clampedProgress.toFixed(0)}%
          </span>
        )}
      </div>
      <div className={classNames('w-full bg-[#1A1A24] rounded-full overflow-hidden', sizeMap[size])}>
        <div
          className={classNames(
            'h-full rounded-full transition-all duration-500 ease-out',
            statusColors[derivedStatus]
          )}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
    </div>
  );
};

export default StatusIndicator;
