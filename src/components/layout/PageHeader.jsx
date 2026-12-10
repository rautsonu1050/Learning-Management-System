import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({
  title,
  subtitle = '',
  breadcrumbs = [],
  actions = null,
  className = '',
}) {
  return (
    <div
      className={[
        'flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="space-y-1">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1.5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-text-secondary">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <Fragment key={crumb.label}>
                    {index > 0 && (
                      <ChevronRight
                        size={13}
                        className="text-text-muted"
                        aria-hidden="true"
                      />
                    )}
                    {isLast || !crumb.to ? (
                      <li
                        aria-current={isLast ? 'page' : undefined}
                        className={isLast ? 'font-medium text-heading' : ''}
                      >
                        {crumb.label}
                      </li>
                    ) : (
                      <li>
                        <Link
                          to={crumb.to}
                          className="transition-colors duration-150 hover:text-primary"
                        >
                          {crumb.label}
                        </Link>
                      </li>
                    )}
                  </Fragment>
                );
              })}
            </ol>
          </nav>
        )}

        <h1 className="text-2xl font-bold tracking-tight text-heading">{title}</h1>
        {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>
      )}
    </div>
  );
}