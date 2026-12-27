import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  RefreshCw,
  Search,
  Truck,
} from 'lucide-react';
import { getAssignedParcels, updateCourierParcelStatus } from '../api/courier.api';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api-client';
import {
  NEXT_COURIER_STATUS,
  PARCEL_STATUS_ORDER,
  STATUS_META,
} from '../lib/constants';
import { classNames } from '../lib/formatters';
import type { ParcelResponse, ParcelStatus } from '../types/api';
import { ConfirmDialog } from '../components/parcels/ConfirmDialog';
import { ParcelDetailDrawer } from '../components/parcels/ParcelDetailDrawer';
import { ParcelStatsStrip } from '../components/parcels/ParcelStatsStrip';
import { ParcelTable } from '../components/parcels/ParcelTable';
import { Button } from '../components/ui/Button';
import { Card, EmptyState, Spinner } from '../components/ui/Surface';

export function CourierDashboardPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<'ALL' | ParcelStatus>('ALL');
  const [search, setSearch] = useState('');
  const [selectedParcel, setSelectedParcel] = useState<ParcelResponse | null>(null);
  const [deliveryConfirm, setDeliveryConfirm] = useState<ParcelResponse | null>(null);
  const [failureConfirm, setFailureConfirm] = useState<ParcelResponse | null>(null);
  const [updatingTracking, setUpdatingTracking] = useState<string | null>(null);

  const queueQuery = useQuery({
    queryKey: ['courier', 'parcels'],
    queryFn: getAssignedParcels,
  });

  const statusMutation = useMutation({
    mutationFn: ({ trackingNumber, status, note }: { trackingNumber: string; status: ParcelStatus; note?: string }) =>
      updateCourierParcelStatus(trackingNumber, status, note),
    onMutate: ({ trackingNumber }) => {
      setUpdatingTracking(trackingNumber);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['courier', 'parcels'] });
      queryClient.invalidateQueries({ queryKey: ['tracking', updated.trackingNumber] });
      showToast({
        tone: 'success',
        title: `Marked as ${STATUS_META[updated.status].label}`,
        description: updated.trackingNumber,
      });
      setDeliveryConfirm(null);
      setFailureConfirm(null);
      if (selectedParcel?.trackingNumber === updated.trackingNumber) {
        setSelectedParcel(updated);
      }
    },
    onError: (error) => {
      showToast({
        tone: 'error',
        title: 'Status update failed',
        description: error instanceof ApiError ? error.message : 'Please try again.',
      });
    },
    onSettled: () => {
      setUpdatingTracking(null);
    },
  });

  const parcels = queueQuery.data ?? [];

  const stats = useMemo(() => {
    const booked = parcels.filter((p) => p.status === 'BOOKED').length;
    const inMotion = parcels.filter(
      (p) => p.status === 'PICKED_UP' || p.status === 'IN_TRANSIT' || p.status === 'OUT_FOR_DELIVERY',
    ).length;
    const delivered = parcels.filter((p) => p.status === 'DELIVERED').length;
    return [
      {
        label: 'Assigned',
        value: parcels.length,
        icon: <ClipboardList className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-[#141516]/8 text-[#141516]/80',
      },
      {
        label: 'Ready for Pickup',
        value: booked,
        icon: <PackageCheck className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600',
      },
      {
        label: 'In Motion',
        value: inMotion,
        icon: <Truck className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-[#e2dedd] text-[#0a0b0c]',
      },
      {
        label: 'Delivered',
        value: delivered,
        icon: <CheckCircle2 className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600',
      },
    ];
  }, [parcels]);

  const filteredParcels = useMemo(() => {
    const term = search.trim().toLowerCase();
    return parcels.filter((parcel) => {
      if (statusFilter !== 'ALL' && parcel.status !== statusFilter) return false;
      if (!term) return true;
      return (
        parcel.trackingNumber.toLowerCase().includes(term) ||
        parcel.recipientName.toLowerCase().includes(term) ||
        parcel.pickupAddress.toLowerCase().includes(term) ||
        parcel.deliveryAddress.toLowerCase().includes(term)
      );
    });
  }, [parcels, statusFilter, search]);

  const handleAdvance = (parcel: ParcelResponse) => {
    const nextStatus = NEXT_COURIER_STATUS[parcel.status];
    if (!nextStatus) return;
    if (nextStatus === 'DELIVERED') {
      setDeliveryConfirm(parcel);
      return;
    }
    statusMutation.mutate({ trackingNumber: parcel.trackingNumber, status: nextStatus });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display uppercase text-2xl font-bold tracking-tight text-[#141516] sm:text-3xl">
            Delivery Agent Queue
          </h1>
          <p className="mt-1 text-sm text-[#141516]/65">
            Advance your assigned deliveries step-by-step through the shipment lifecycle.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => queueQuery.refetch()}
          isLoading={queueQuery.isFetching}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Queue
        </Button>
      </header>

      <ParcelStatsStrip stats={stats} />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#141516]/14 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', ...PARCEL_STATUS_ORDER, 'DELIVERY_FAILED', 'CANCELLED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={classNames(
                  'cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                  statusFilter === status
                    ? 'bg-[#0a0b0c] text-white'
                    : 'bg-[#141516]/8 text-[#141516]/65 hover:bg-[#141516]/14 hover:text-[#141516]',
                )}
              >
                {status === 'ALL' ? 'All' : STATUS_META[status].label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8f8b8a]/80" />
            <input
              type="search"
              placeholder="Search tracking ID, address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#141516]/20 bg-white pr-3 pl-9 text-sm text-[#141516] placeholder:text-[#8f8b8a]/80 focus:border-[#0a0b0c] focus:ring-2 focus:ring-[#0a0b0c]/15 focus:outline-none"
            />
          </div>
        </div>

        {queueQuery.isLoading ? (
          <Spinner label="Loading assigned deliveries..." />
        ) : queueQuery.isError ? (
          <EmptyState
            icon={<Ban className="h-6 w-6 text-rose-500" />}
            title="Could not load delivery-agent queue"
            description={
              queueQuery.error instanceof Error
                ? queueQuery.error.message
                : 'An unexpected error occurred.'
            }
            action={
              <Button variant="secondary" onClick={() => queueQuery.refetch()}>
                Retry
              </Button>
            }
          />
        ) : filteredParcels.length === 0 ? (
          <EmptyState
            icon={<Truck className="h-6 w-6" />}
            title={parcels.length === 0 ? 'No assigned parcels' : 'No matching parcels'}
            description={
              parcels.length === 0
                ? 'When an admin assigns parcels to your account, they will appear here.'
                : 'Adjust your status filter or search query to see other assigned parcels.'
            }
          />
        ) : (
          <ParcelTable
            parcels={filteredParcels}
            showCourier={false}
            onSelectParcel={setSelectedParcel}
            renderActions={(parcel) => {
              const nextStatus = NEXT_COURIER_STATUS[parcel.status];
              return (
                <>
                  {nextStatus ? (
                    <Button
                      size="sm"
                      isLoading={updatingTracking === parcel.trackingNumber}
                      onClick={() => handleAdvance(parcel)}
                    >
                      {STATUS_META[nextStatus].stepActionLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : null}
                  {parcel.status === 'OUT_FOR_DELIVERY' ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                      onClick={() => setFailureConfirm(parcel)}
                    >
                      Mark Delivery Failed
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedParcel(parcel)}
                  >
                    Details
                  </Button>
                </>
              );
            }}
          />
        )}
      </Card>

      <ParcelDetailDrawer
        parcel={selectedParcel}
        onClose={() => setSelectedParcel(null)}
      />

      <ConfirmDialog
        open={Boolean(deliveryConfirm)}
        title="Confirm delivery completion"
        description={
          deliveryConfirm
            ? `Mark parcel ${deliveryConfirm.trackingNumber} as Delivered? This completes the shipment lifecycle and cannot be undone.`
            : ''
        }
        confirmLabel="Mark Delivered"
        confirmVariant="primary"
        isLoading={statusMutation.isPending}
        onConfirm={() => {
          if (deliveryConfirm) {
            statusMutation.mutate({
              trackingNumber: deliveryConfirm.trackingNumber,
              status: 'DELIVERED',
            });
          }
        }}
        onClose={() => setDeliveryConfirm(null)}
      />

      <ConfirmDialog
        open={Boolean(failureConfirm)}
        title="Confirm failed delivery"
        description={
          failureConfirm
            ? `Record a failed delivery attempt for parcel ${failureConfirm.trackingNumber}? You can schedule another attempt afterward.`
            : ''
        }
        confirmLabel="Mark Failed"
        confirmVariant="danger"
        isLoading={statusMutation.isPending}
        onConfirm={() => {
          if (failureConfirm) {
            statusMutation.mutate({
              trackingNumber: failureConfirm.trackingNumber,
              status: 'DELIVERY_FAILED',
            });
          }
        }}
        onClose={() => setFailureConfirm(null)}
      />
    </div>
  );
}
