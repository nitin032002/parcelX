import type { HTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { classNames } from '../../lib/formatters';

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={classNames(
        'rounded-3xl border border-[#141516]/14 bg-[#F7F5EF] shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_1px_2px_rgba(10,11,12,0.03)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-[0.04em] whitespace-nowrap uppercase',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Spinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-[#141516]/60">
      <Loader2 className="h-7 w-7 animate-spin text-[#0a0b0c]" />
      <p className="text-xs font-bold tracking-[0.12em] uppercase">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center sm:py-16">
      <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-full bg-[#0a0b0c] text-[#F7F5EF] shadow-lg shadow-black/10">
        {icon}
      </div>
      <h3
        className="text-lg font-extrabold tracking-tight text-[#141516] uppercase sm:text-xl"
        style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
      >
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#141516]/65">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
