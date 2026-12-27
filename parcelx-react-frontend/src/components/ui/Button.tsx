import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { classNames } from '../../lib/formatters';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0a0b0c] text-[#F7F5EF] hover:bg-[#1f2124] disabled:bg-[#0a0b0c]/40 disabled:text-[#F7F5EF]/70',
  secondary:
    'bg-[#F7F5EF] text-[#141516] border border-[#141516]/20 hover:border-[#141516] hover:bg-white disabled:bg-[#e2dedd] disabled:text-[#141516]/40',
  ghost:
    'bg-transparent text-[#141516]/75 hover:bg-[#141516]/8 hover:text-[#141516] disabled:text-[#141516]/35',
  danger:
    'bg-rose-700 text-[#F7F5EF] hover:bg-rose-800 disabled:bg-rose-300',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-xs rounded-full gap-1.5',
  md: 'h-10 px-5 text-xs uppercase tracking-[0.06em] rounded-full gap-2',
  lg: 'h-12 px-6 text-xs uppercase tracking-[0.06em] rounded-full gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={classNames(
          'inline-flex shrink-0 cursor-pointer items-center justify-center font-bold transition-colors disabled:cursor-not-allowed',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
