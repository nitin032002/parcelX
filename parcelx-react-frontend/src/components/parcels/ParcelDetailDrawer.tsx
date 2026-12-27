import { Copy, ExternalLink, MapPin, Phone, Scale, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatTimestamp, formatWeight } from '../../lib/formatters';
import type { ParcelResponse } from '../../types/api';
import { Button } from '../ui/Button';
import { Drawer } from '../ui/Overlays';
import { StatusBadge } from './StatusBadge';
import { StatusTimeline } from './StatusTimeline';

interface ParcelDetailDrawerProps {
  parcel: ParcelResponse | null;
  onClose: () => void;
}

export function ParcelDetailDrawer({ parcel, onClose }: ParcelDetailDrawerProps) {
  const { session } = useAuth();
  const { showToast } = useToast();

  const handleCopy = async () => {
    if (!parcel) return;
    try {
      await navigator.clipboard.writeText(parcel.trackingNumber);
      showToast({ tone: 'success', title: 'Tracking number copied' });
    } catch {
      showToast({ tone: 'error', title: 'Could not copy to clipboard' });
    }
  };

  return (
    <Drawer
      open={Boolean(parcel)}
      onClose={onClose}
      title="Parcel Details"
      subtitle={parcel?.trackingNumber}
    >
      {parcel ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#141516]/14 bg-[#e2dedd]/55 p-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#8f8b8a]">Current Status</p>
              <StatusBadge status={parcel.status} />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleCopy}>
                <Copy className="h-3.5 w-3.5" />
                Copy ID
              </Button>
              {session?.role === 'CUSTOMER' ? (
                <Link to={`/track/${parcel.trackingNumber}`} onClick={onClose}>
                  <Button variant="secondary" size="sm">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Track Page
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#141516]/14 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#8f8b8a] uppercase">
                <User className="h-3.5 w-3.5" />
                Sender
              </h3>
              <p className="mt-2 text-sm font-semibold text-[#141516]">{parcel.senderName}</p>
              <a
                href={`tel:${parcel.senderPhone}`}
                className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#0a0b0c] hover:underline tabular-nums"
              >
                <Phone className="h-3 w-3" />
                {parcel.senderPhone}
              </a>
              <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#141516]/65">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8f8b8a]/80" />
                {parcel.pickupAddress}
              </p>
            </div>

            <div className="rounded-xl border border-[#141516]/14 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#8f8b8a] uppercase">
                <User className="h-3.5 w-3.5" />
                Recipient
              </h3>
              <p className="mt-2 text-sm font-semibold text-[#141516]">{parcel.recipientName}</p>
              <a
                href={`tel:${parcel.recipientPhone}`}
                className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#0a0b0c] hover:underline tabular-nums"
              >
                <Phone className="h-3 w-3" />
                {parcel.recipientPhone}
              </a>
              <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#141516]/65">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8f8b8a]/80" />
                {parcel.deliveryAddress}
              </p>
            </div>
          </section>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-[#141516]/14 p-4 text-xs">
            <div>
              <dt className="text-[#8f8b8a]">Weight</dt>
              <dd className="mt-0.5 flex items-center gap-1 font-semibold text-[#141516] tabular-nums">
                <Scale className="h-3.5 w-3.5 text-[#8f8b8a]/80" />
                {formatWeight(parcel.weightKg)}
              </dd>
            </div>
            <div>
              <dt className="text-[#8f8b8a]">Description</dt>
              <dd className="mt-0.5 font-medium text-[#141516]">{parcel.description || 'â€”'}</dd>
            </div>
            <div>
              <dt className="text-[#8f8b8a]">Assigned Delivery Agent</dt>
              <dd className="mt-0.5 truncate font-semibold text-[#141516]">
                {parcel.assignedCourierEmail ?? 'Unassigned'}
              </dd>
            </div>
            <div>
              <dt className="text-[#8f8b8a]">Booked At</dt>
              <dd className="mt-0.5 font-medium text-[#141516] tabular-nums">
                {formatTimestamp(parcel.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[#8f8b8a]">Last Updated</dt>
              <dd className="mt-0.5 font-medium text-[#141516] tabular-nums">
                {formatTimestamp(parcel.updatedAt)}
              </dd>
            </div>
            {parcel.customerEmail ? (
              <div className="col-span-2">
                <dt className="text-[#8f8b8a]">Customer Account</dt>
                <dd className="mt-0.5 truncate font-medium text-[#141516]">
                  {parcel.customerEmail}
                </dd>
              </div>
            ) : null}
          </dl>

          <section>
            <h3 className="mb-4 text-sm font-semibold text-[#141516]">Status History</h3>
            <StatusTimeline events={parcel.statusHistory} />
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-[#141516]">Assignment History</h3>
            {parcel.assignmentHistory.length === 0 ? (
              <p className="text-xs text-[#8f8b8a]">No delivery-agent assignment recorded yet.</p>
            ) : (
              <ol className="space-y-3">
                {[...parcel.assignmentHistory].reverse().map((event, index) => (
                  <li key={`${event.assignedAt}-${index}`} className="rounded-lg border border-[#141516]/14 p-3 text-xs">
                    <p className="font-semibold text-[#141516]">{event.deliveryAgentEmail}</p>
                    <p className="mt-1 text-[#8f8b8a]">
                      Assigned by {event.assignedByEmail ?? 'not recorded'} Â· {formatTimestamp(event.assignedAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      ) : null}
    </Drawer>
  );
}
