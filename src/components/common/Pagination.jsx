import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGINATION_DEFAULTS } from '@/utils/constants';

function buildPageRange(currentPage, totalPages, maxVisible) {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) {
    pages.push('ellipsis-left');
  }

  for (let page = left; page <= right; page += 1) {
    pages.push(page);
  }

  if (right < totalPages - 1) {
    pages.push('ellipsis-right');
  }

  pages.push(totalPages);
  return pages;
}

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = PAGINATION_DEFAULTS.PAGE_SIZE,
  onPageChange,
  className = '',
}) {
  if (totalPages <= 1 && totalItems === 0) return null;

  const safePage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));
  const pageItems = buildPageRange(
    safePage,
    Math.max(1, totalPages),
    PAGINATION_DEFAULTS.MAX_VISIBLE_PAGES
  );

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  return (
    <div
      className={[
        'flex flex-col items-center justify-between gap-3 sm:flex-row',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {totalItems > 0 ? (
        <p className="text-sm text-text-secondary">
          Showing <span className="font-medium text-heading">{startItem}</span> to{' '}
          <span className="font-medium text-heading">{endItem}</span> of{' '}
          <span className="font-medium text-heading">{totalItems}</span> results
        </p>
      ) : (
        <p className="text-sm text-text-secondary">
          Page <span className="font-medium text-heading">{safePage}</span> of{' '}
          <span className="font-medium text-heading">{Math.max(1, totalPages)}</span>
        </p>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="inline-flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange?.(safePage - 1)}
            aria-label="Previous page"
            className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-[10px] border border-border bg-surface px-2.5 text-sm font-medium text-text-primary transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="sr-only sm:not-sr-only sm:ml-1">Prev</span>
          </button>

          <div className="hidden items-center gap-1.5 sm:flex">
            {pageItems.map((item) =>
              typeof item === 'string' ? (
                <span
                  key={item}
                  aria-hidden="true"
                  className="inline-flex h-9 min-w-[32px] items-center justify-center text-sm text-text-muted"
                >
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange?.(item)}
                  aria-label={`Page ${item}`}
                  aria-current={item === safePage ? 'page' : undefined}
                  className={[
                    'inline-flex h-9 min-w-[36px] items-center justify-center rounded-[10px] border px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none',
                    item === safePage
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-surface text-text-primary hover:bg-[#F8FAFC] hover:text-heading',
                  ].join(' ')}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <span className="px-2 text-xs font-medium text-text-secondary sm:hidden">
            {safePage} / {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange?.(safePage + 1)}
            aria-label="Next page"
            className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-[10px] border border-border bg-surface px-2.5 text-sm font-medium text-text-primary transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
          >
            <span className="sr-only sm:not-sr-only sm:mr-1">Next</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}