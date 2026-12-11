import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-white hover:bg-primary-hover border border-transparent shadow-xs',
  secondary:
    'bg-secondary text-white hover:bg-[#7450DF] border border-transparent shadow-xs',
  outline:
    'bg-surface text-text-primary border border-border hover:bg-[#F8FAFC] hover:text-heading',
  ghost:
    'bg-transparent text-text-secondary border border-transparent hover:bg-[#F0EBFF]/60 hover:text-primary',
  danger:
    'bg-danger text-white hover:bg-[#B91C1C] border border-transparent shadow-xs',
};

const SIZE_CLASSES = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-xs font-semibold gap-1.5',
  md: 'min-h-[44px] px-5 py-2 text-sm font-semibold gap-2',
  lg: 'min-h-[48px] px-6 py-2.5 text-base font-bold gap-2.5',
};

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  ...props
}) {
  const isDisabled = disabled || isLoading;
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={[
        'inline-flex items-center justify-center rounded-[10px]',
        'transition-all duration-150 motion-reduce:transition-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        fullWidth ? 'w-full' : '',
        variantClass,
        sizeClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {isLoading ? (
        <Loader2
          size={size === 'sm' ? 14 : 16}
          className="animate-spin motion-reduce:animate-none shrink-0"
          aria-hidden="true"
        />
      ) : (
        leftIcon && <span className="inline-flex shrink-0" aria-hidden="true">{leftIcon}</span>
      )}

      <span>{children}</span>

      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
}