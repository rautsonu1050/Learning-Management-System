import { useId } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({
  value = '',
  onChange,
  onClear,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  disabled = false,
  className = '',
  inputClassName = '',
}) {
  const inputId = useId();

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange?.('');
    }
  };

  return (
    <div className={['relative w-full', className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className="sr-only">
        {ariaLabel}
      </label>

      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
        <Search size={17} aria-hidden="true" />
      </span>

      <input
        id={inputId}
        type="text"
        role="searchbox"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={[
          'h-[42px] w-full rounded-[10px] border border-border bg-surface pl-10 pr-10 text-sm text-text-primary',
          'placeholder:text-text-muted',
          'transition-colors duration-150 motion-reduce:transition-none',
          'hover:border-[#CBD5E1] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20',
          'disabled:cursor-not-allowed disabled:bg-background disabled:opacity-60',
          inputClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      />

      {value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute inset-y-0 right-1.5 my-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors duration-150 hover:bg-[#F1F5F9] hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}