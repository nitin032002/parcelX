import { STATUS_META } from '../../lib/constants';
import { classNames } from '../../lib/formatters';
import type { ParcelStatus } from '../../types/api';
import { Badge } from '../ui/Surface';

export function StatusBadge({ status }: { status: ParcelStatus }) {
  const meta = STATUS_META[status];
  return (
    <Badge className={meta.badgeClasses}>
      <span className={classNames('h-1.5 w-1.5 rounded-full', meta.dotColor)} aria-hidden="true" />
      {meta.label}
    </Badge>
  );
}
