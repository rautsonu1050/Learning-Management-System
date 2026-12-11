import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function AuthInput({
  label,
  type = 'text',
  icon: Icon = null,
  error = '',
  registration = {},
  autoComplete,
  placeholder = '',
}) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      <div
        className={[
          'flex h-12 items-center gap-3 rounded-[12px] border bg-white/[0.04] px-3.5 transition-all duration-200',
          'focus-within:bg-white/[0.06] focus-within:ring-2',
          error
            ? 'border-[#F87171]/80 focus-within:border-[#F87171] focus-within:ring-[#F87171]/25'
            : 'border-white/15 hover:border-white/25 focus-within:border-[#818CF8] focus-within:ring-[#818CF8]/25',
        ].join(' ')}
      >
        {Icon && (
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#CBD5E1]">
            <Icon size={15} aria-hidden="true" />
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          autoComplete={autoComplete}
          placeholder={placeholder || label}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className="h-full w-full bg-transparent text-sm text-white placeholder:text-[#94A3B8] focus:outline-none"
          {...registration}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            aria-pressed={showPassword}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]"
          >
            {showPassword ? (
              <EyeOff size={16} aria-hidden="true" />
            ) : (
              <Eye size={16} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="pl-1 text-xs font-medium text-[#FCA5A5]">
          {error}
        </p>
      )}
    </div>
  );
}