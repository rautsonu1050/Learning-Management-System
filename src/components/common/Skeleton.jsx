export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={[
        'animate-pulse rounded-[10px] bg-[#E2E8F0]/75 motion-reduce:animate-none',
        className,
      ].join(' ')}
    />
  );
}

export function CardSkeletonGrid({ count = 3 }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="edu-card overflow-hidden p-6 space-y-4">
          <Skeleton className="aspect-video w-full rounded-[12px]" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}