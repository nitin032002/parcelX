import { Ban, Check, CircleDot, Clock } from 'lucide-react';
import { PARCEL_STATUS_ORDER, STATUS_META } from '../../lib/constants';
import { classNames } from '../../lib/formatters';
import type { ParcelStatus } from '../../types/api';

interface StatusStepperProps {
  status: ParcelStatus;
}

export function StatusStepper({ status }: StatusStepperProps) {
  if (status === 'DELIVERY_FAILED') {
    return (
      <div
        className="flex items-center gap-3 rounded-2xl border border-amber-700/25 bg-amber-500/10 px-4 py-3.5 text-amber-950"
        role="status"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-700 text-[#F7F5EF]">
          <Clock className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-bold">Delivery Attempt Failed</p>
          <p className="text-xs text-amber-900/80">
            The delivery agent can schedule another attempt.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'CANCELLED') {
    return (
      <div
        className="flex items-center gap-3 rounded-2xl border border-rose-700/25 bg-rose-500/10 px-4 py-3.5 text-rose-950"
        role="status"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-700 text-[#F7F5EF]">
          <Ban className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-bold">Shipment Cancelled</p>
          <p className="text-xs text-rose-900/80">
            {STATUS_META.CANCELLED.shortDescription}
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = PARCEL_STATUS_ORDER.indexOf(status);

  return (
    <ol
      className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-2"
      aria-label="Parcel delivery progress"
    >
      {PARCEL_STATUS_ORDER.map((step, index) => {
        const isCompleted = index < currentIndex || status === 'DELIVERED';
        const isCurrent = index === currentIndex && status !== 'DELIVERED';
        const meta = STATUS_META[step];

        return (
          <li
            key={step}
            aria-current={index === currentIndex ? 'step' : undefined}
            className="relative flex items-center gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center"
          >
            {index < PARCEL_STATUS_ORDER.length - 1 ? (
              <div
                aria-hidden="true"
                className={classNames(
                  'hidden h-0.5 sm:absolute sm:top-4 sm:left-[calc(50%+1.25rem)] sm:block sm:w-[calc(100%-2.5rem)]',
                  index < currentIndex ? 'bg-[#0a0b0c]' : 'bg-[#141516]/15',
                )}
              />
            ) : null}

            <span
              className={classNames(
                'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                isCompleted
                  ? 'border-[#0a0b0c] bg-[#0a0b0c] text-[#F7F5EF]'
                  : isCurrent
                    ? 'border-[#0a0b0c] bg-[#e2dedd] text-[#0a0b0c]'
                    : 'border-[#141516]/20 bg-[#F7F5EF] text-[#8f8b8a]',
              )}
            >
              {isCompleted ? (
                <Check className="h-4 w-4 stroke-[2.5]" />
              ) : isCurrent ? (
                <CircleDot className="h-4 w-4" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
            </span>

            <span
              className={classNames(
                'text-xs font-bold tracking-[0.02em] sm:leading-tight',
                isCompleted || isCurrent ? 'text-[#141516]' : 'text-[#8f8b8a]',
              )}
            >
              {meta.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
