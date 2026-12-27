import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Package, Scale, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatShortDate, formatWeight } from '../../lib/formatters';
import type { ParcelResponse } from '../../types/api';
import { StatusBadge } from './StatusBadge';

interface ParcelTableProps {
  parcels: ParcelResponse[];
  showCustomer?: boolean;
  showCourier?: boolean;
  onSelectParcel: (parcel: ParcelResponse) => void;
  renderActions?: (parcel: ParcelResponse) => ReactNode;
}

export function ParcelTable({
  parcels,
  showCustomer = false,
  showCourier = true,
  onSelectParcel,
  renderActions,
}: ParcelTableProps) {
  const { session } = useAuth();

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#141516]/14 bg-[#141516]/[0.03] text-[11px] font-bold tracking-[0.12em] text-[#8f8b8a] uppercase">
              <th className="px-5 py-3.5">Tracking</th>
              <th className="px-4 py-3.5">Route</th>
              <th className="px-4 py-3.5">Recipient</th>
              {showCustomer ? <th className="px-4 py-3.5">Customer</th> : null}
              {showCourier ? <th className="px-4 py-3.5">Delivery Agent</th> : null}
              <th className="px-4 py-3.5">Weight</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#141516]/10">
            {parcels.map((parcel) => (
              <tr
                key={parcel.trackingNumber}
                className="transition-colors hover:bg-[#141516]/[0.03]"
              >
                <td className="px-5 py-4 align-top">
                  <button
                    type="button"
                    onClick={() => onSelectParcel(parcel)}
                    className="cursor-pointer font-mono text-xs font-bold text-[#141516] underline decoration-[#141516]/25 underline-offset-4 hover:decoration-[#141516]"
                  >
                    {parcel.trackingNumber}
                  </button>
                  <p className="mt-1 text-xs text-[#8f8b8a]">
                    {formatShortDate(parcel.createdAt)}
                  </p>
                </td>
                <td className="max-w-[230px] px-4 py-4 align-top">
                  <div className="flex items-start gap-1.5 text-xs text-[#141516]/65">
                    <span className="truncate" title={parcel.pickupAddress}>
                      {parcel.pickupAddress}
                    </span>
                  </div>
                  <div className="mt-1 flex items-start gap-1.5 text-xs font-bold text-[#141516]">
                    <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-[#8f8b8a]" />
                    <span className="truncate" title={parcel.deliveryAddress}>
                      {parcel.deliveryAddress}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 align-top">
                  <p className="font-bold text-[#141516]">{parcel.recipientName}</p>
                  <p className="text-xs text-[#8f8b8a] tabular-nums">{parcel.recipientPhone}</p>
                </td>
                {showCustomer ? (
                  <td className="max-w-[180px] truncate px-4 py-4 align-top text-xs text-[#141516]/70">
                    {parcel.customerEmail ?? '—'}
                  </td>
                ) : null}
                {showCourier ? (
                  <td className="max-w-[180px] px-4 py-4 align-top text-xs">
                    {parcel.assignedCourierEmail ? (
                      <span className="inline-flex items-center gap-1.5 truncate font-medium text-[#141516]">
                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#0a0b0c]" />
                        <span className="truncate">{parcel.assignedCourierEmail}</span>
                      </span>
                    ) : (
                      <span className="text-[#8f8b8a] italic">Unassigned</span>
                    )}
                  </td>
                ) : null}
                <td className="px-4 py-4 align-top text-xs font-bold text-[#141516] tabular-nums whitespace-nowrap">
                  {formatWeight(parcel.weightKg)}
                </td>
                <td className="px-4 py-4 align-top">
                  <StatusBadge status={parcel.status} />
                </td>
                <td className="px-5 py-4 align-top text-right">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {renderActions ? renderActions(parcel) : null}
                    {session?.role === 'CUSTOMER' ? (
                      <Link
                        to={`/track/${parcel.trackingNumber}`}
                        className="text-xs font-bold text-[#141516]/75 hover:text-[#0a0b0c] hover:underline"
                      >
                        Track
                      </Link>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="divide-y divide-[#141516]/12 md:hidden">
        {parcels.map((parcel) => (
          <article key={parcel.trackingNumber} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectParcel(parcel)}
                  className="cursor-pointer truncate font-mono text-xs font-bold text-[#141516] underline underline-offset-4"
                >
                  {parcel.trackingNumber}
                </button>
                <p className="mt-1 text-sm font-bold text-[#141516]">
                  {parcel.recipientName}
                </p>
              </div>
              <StatusBadge status={parcel.status} />
            </div>

            <div className="space-y-1.5 text-xs text-[#141516]/70">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8f8b8a]" />
                <span className="line-clamp-2">{parcel.deliveryAddress}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Scale className="h-3.5 w-3.5 text-[#8f8b8a]" />
                  {formatWeight(parcel.weightKg)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Package className="h-3.5 w-3.5 text-[#8f8b8a]" />
                  {formatShortDate(parcel.createdAt)}
                </span>
              </div>
              {showCourier ? (
                <p className="truncate">
                  <span className="font-bold text-[#8f8b8a]">Delivery Agent: </span>
                  {parcel.assignedCourierEmail ?? 'Unassigned'}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {renderActions ? renderActions(parcel) : null}
              {session?.role === 'CUSTOMER' ? (
                <Link
                  to={`/track/${parcel.trackingNumber}`}
                  className="ml-auto text-xs font-bold text-[#141516] hover:underline"
                >
                  Track →
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
