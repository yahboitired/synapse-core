import { cn } from '@/utils/cn';

interface StatusDotProps {
  status: 'active' | 'online' | 'running' | 'busy' | 'offline' | 'error' | 'failed' | 'queued' | 'completed' | 'pending' | 'idle';
  size?: 'sm' | 'md';
}

export function StatusDot({ status, size = 'md' }: StatusDotProps) {
  const colors: Record<string, string> = {
    active: 'bg-green-500 shadow-green-500/30',
    online: 'bg-green-500 shadow-green-500/30',
    running: 'bg-green-500 shadow-green-500/30',
    busy: 'bg-amber-400 shadow-amber-400/30',
    offline: 'bg-red-500',
    error: 'bg-red-500',
    failed: 'bg-red-500',
    queued: 'bg-gray-400',
    completed: 'bg-gold',
    pending: 'bg-amber-400',
    idle: 'bg-gray-300',
  };

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
  };

  const pulseStatuses = ['active', 'online', 'running'];
  const shouldPulse = pulseStatuses.includes(status);

  return (
    <span
      className={cn(
        'rounded-full shadow-[0_0_0_3px]',
        sizeClasses[size],
        colors[status] || 'bg-gray-400',
        shouldPulse && 'animate-pulse'
      )}
    />
  );
}