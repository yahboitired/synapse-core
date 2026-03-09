import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon: string;
  onClick?: () => void;
}

export function StatCard({ title, value, trend, trendUp, icon, onClick }: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'premium-card p-6',
        onClick && 'cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-charcoal-400 mb-2 font-medium">{title}</p>
          <p className="text-3xl font-serif font-semibold text-charcoal-700">{value}</p>
          {trend && (
            <p className={cn(
              'text-xs mt-2 font-medium',
              trendUp ? 'text-green-600' : 'text-red-500'
            )}>
              {trendUp ? '↑' : '↓'} {trend}
            </p>
          )}
        </div>
        <div className="p-3 rounded-xl bg-cream-100 text-2xl">{icon}</div>
      </div>
    </div>
  );
}