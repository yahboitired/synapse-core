import { cn } from '@/utils/cn';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'gold' | 'silver' | 'green' | 'amber' | 'red';
}

export function Badge({ children, variant = 'silver' }: BadgeProps) {
  const variants = {
    gold: 'bg-gold/15 text-gold-dark border-gold/30',
    silver: 'bg-charcoal-400/10 text-charcoal-500 border-charcoal-400/20',
    green: 'bg-green-100 text-green-700 border-green-200',
    amber: 'bg-amber-100 text-amber-700 border-amber-200',
    red: 'bg-red-100 text-red-700 border-red-200',
  };

  return (
    <span className={cn('px-3 py-1 rounded-full text-xs font-medium border', variants[variant])}>
      {children}
    </span>
  );
}