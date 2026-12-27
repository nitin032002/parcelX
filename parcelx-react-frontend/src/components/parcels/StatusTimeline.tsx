import { Clock3 } from 'lucide-react';
import { ROLE_BADGE_CLASSES, ROLE_LABEL, STATUS_META } from '../../lib/constants';
import { classNames, formatTimestamp } from '../../lib/formatters';
import type { ParcelStatusEventResponse } from '../../types/api';
import { Badge } from '../ui/Surface';

export function StatusTimeline({ events }: { events: ParcelStatusEventResponse[] }) {
  if (events.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-[#8f8b8a]">
        No status events have been recorded yet.
      </p>
    );
  }

  const ordered = [...events].reverse();

  return (
    <ol
      className="relative space-y-5 border-l border-[#141516]/18 pl-6"
      aria-label="Status history timeline"
    >
      {ordered.map((event, index) => {
        const meta = STATUS_META[event.status];
        const isLatest = index === 0;
        return (
          <li key={`${event.status}-${event.changedAt}-${index}`} className="relative">
            <span
              aria-hidden="true"
              className={classNames(
                'absolute -left-[30px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-[#F7F5EF]',
                isLatest ? 'bg-[#0a0b0c]' : 'bg-[#8f8b8a]/60',
              )}
            />
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#141516]">{meta.label}</span>
                {event.actorRole ? (
                  <Badge className={ROLE_BADGE_CLASSES[event.actorRole]}>
                    {ROLE_LABEL[event.actorRole]}
                  </Badge>
                ) : null}
                {isLatest ? (
                  <span className="text-[11px] font-bold tracking-[0.08em] text-[#0a0b0c] uppercase">
                    Latest
                  </span>
                ) : null}
              </div>
              <time className="flex items-center gap-1.5 text-xs text-[#8f8b8a] tabular-nums">
                <Clock3 className="h-3.5 w-3.5" />
                {formatTimestamp(event.changedAt)}
              </time>
            </div>
            <p className="mt-1 text-xs text-[#141516]/70">
              {event.note || meta.shortDescription}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
