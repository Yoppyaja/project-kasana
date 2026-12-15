import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  rightElement?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, icon, rightElement, containerClassName = '', className = '', id, required, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">{icon}</span>}
        <input
          ref={ref}
          id={inputId}
          {...rest}
          className={`w-full rounded-xl border bg-canvas/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 transition-all focus:bg-surface focus-ring ${
            error ? 'border-red-300 bg-red-50/40' : 'border-line hover:border-slate-300'
          } ${icon ? 'pl-10' : ''} ${rightElement ? 'pr-10' : ''} ${className}`}
        />
        {rightElement && <span className="absolute right-2 top-1/2 -translate-y-1/2">{rightElement}</span>}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
});

interface SelectProps extends InputHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  children: ReactNode;
}

export function Select({ label, error, children, className = '', id, required, ...rest }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          {...rest}
          className={`w-full appearance-none rounded-xl border bg-canvas/40 px-3.5 py-2.5 pr-9 text-sm text-ink transition-all focus:bg-surface focus-ring ${
            error ? 'border-red-300' : 'border-line hover:border-slate-300'
          } ${className}`}
        >
          {children}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, className = '', id, required, ...rest },
  ref,
) {
  const autoId = useId();
  const areaId = id ?? autoId;
  return (
    <div>
      {label && (
        <label htmlFor={areaId} className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={areaId}
        {...rest}
        className={`w-full rounded-xl border bg-canvas/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 transition-all focus:bg-surface focus-ring ${
          error ? 'border-red-300' : 'border-line hover:border-slate-300'
        } ${className}`}
      />
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
});
