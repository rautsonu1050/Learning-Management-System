import { Loader2 } from 'lucide-react';

const SIZE_MAP = {
  sm: 18,
  md: 28,
  lg: 40,
};

export default function LoadingSpinner({
  size = 'md',
  label = 'Loading...',
  showLabel = false,
  fullScreen = false,
  className = '',
}) {
  const iconSize = SIZE_MAP[size] || SIZE_MAP.md;

  const spinnerContent = (
    <div
      role="status"
      aria-live="polite"
      className={[
        'inline-flex flex-col items-center justify-center gap-2.5 text-center',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Loader2
        size={iconSize}
        className="animate-spin text-primary motion-reduce:animate-none"
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-sm font-medium text-text-secondary">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-[2px]">
        <div className="edu-card px-8 py-6">{spinnerContent}</div>
      </div>
    );
  }

  return spinnerContent;
}