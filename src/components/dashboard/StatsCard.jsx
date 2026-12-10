import { TrendingDown, TrendingUp } from 'lucide-react';

const TONE_CLASSES = {
  primary: 'bg-[#EEF2FF] text-primary',
  secondary: 'bg-[#F5F3FF] text-secondary',
  success: 'bg-[#DCFCE7] text-[#15803D]',
  warning: 'bg-[#FEF3C7] text-[#B45309]',
  info: 'bg-[#DBEAFE] text-[#1D4ED8]',
};

export default function StatsCard({
  title,
  value,
  subtitle = '',
  trend = '',
  trendDirection = 'up',
  icon: Icon = null,
  tone = 'primary',
  className = '',
}) {
  const iconBadgeClass = TONE_CLASSES[tone] || TONE_CLASSES.primary;
  const isNegative = trendDirection === 'down';

  return (
    <article
      className={[
        'edu-card flex flex-col justify-between gap-4 p-5 transition-colors duration-150 hover:border-[#CBD5E1]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text-secondary">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-heading tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={[
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px]',
              iconBadgeClass,
            ].join(' ')}
          >
            <Icon size={20} aria-hidden="true" />
          </div>
        )}
      </div>

      {(trend || subtitle) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {trend && (
            <span
              className={[
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold',
                isNegative
                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                  : 'bg-[#DCFCE7] text-[#15803D]',
              ].join(' ')}
            >
              {isNegative ? (
                <TrendingDown size={12} aria-hidden="true" />
              ) : (
                <TrendingUp size={12} aria-hidden="true" />
              )}
              <span>{trend}</span>
            </span>
          )}
          {subtitle && <span className="text-text-secondary">{subtitle}</span>}
        </div>
      )}
    </article>
  );
}