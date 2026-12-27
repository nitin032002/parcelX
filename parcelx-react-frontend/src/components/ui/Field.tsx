import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { classNames } from '../../lib/formatters';

interface FieldWrapperProps {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
}

const baseFieldClasses =
  'block w-full rounded-xl border bg-white/75 px-3.5 py-2.5 text-sm text-[#141516] placeholder:text-[#141516]/40 transition-colors focus:border-[#0a0b0c] focus:bg-white focus:outline-none disabled:bg-[#e2dedd]/60 disabled:text-[#141516]/45';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldWrapperProps {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, error, hint, className, ...props }, ref) => {
    const fieldId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={fieldId}
            className="block text-[11px] font-bold tracking-[0.12em] text-[#141516]/75 uppercase"
          >
            {label}
          </label>
        ) : null}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={classNames(
            baseFieldClasses,
            error ? 'border-rose-600 focus:border-rose-700' : 'border-[#141516]/20',
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-rose-700">{error}</p>
        ) : hint ? (
          <p className="text-xs text-[#141516]/55">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = 'Input';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldWrapperProps {}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, id, error, hint, className, rows = 3, ...props }, ref) => {
    const fieldId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={fieldId}
            className="block text-[11px] font-bold tracking-[0.12em] text-[#141516]/75 uppercase"
          >
            {label}
          </label>
        ) : null}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={Boolean(error)}
          className={classNames(
            baseFieldClasses,
            'resize-y',
            error ? 'border-rose-600 focus:border-rose-700' : 'border-[#141516]/20',
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-rose-700">{error}</p>
        ) : hint ? (
          <p className="text-xs text-[#141516]/55">{hint}</p>
        ) : null}
      </div>
    );
  },
);
TextArea.displayName = 'TextArea';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldWrapperProps {}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, id, error, hint, className, children, ...props }, ref) => {
    const fieldId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={fieldId}
            className="block text-[11px] font-bold tracking-[0.12em] text-[#141516]/75 uppercase"
          >
            {label}
          </label>
        ) : null}
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={classNames(
            baseFieldClasses,
            error ? 'border-rose-600 focus:border-rose-700' : 'border-[#141516]/20',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p className="text-xs font-medium text-rose-700">{error}</p>
        ) : hint ? (
          <p className="text-xs text-[#141516]/55">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Select.displayName = 'Select';
