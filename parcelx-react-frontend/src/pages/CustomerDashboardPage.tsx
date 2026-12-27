import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Ban,
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  Search,
  Truck,
} from 'lucide-react';
import { cancelParcelAdmin } from '../api/admin.api';
import { cancelOwnParcel, getMyParcels } from '../api/parcels.api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api-client';
import { ALL_PARCEL_STATUSES, STATUS_META, isTerminalStatus } from '../lib/constants';
import { classNames } from '../lib/formatters';
import type { ParcelResponse, ParcelStatus } from '../types/api';
import { ConfirmDialog } from '../components/parcels/ConfirmDialog';
import { ParcelDetailDrawer } from '../components/parcels/ParcelDetailDrawer';
import { ParcelStatsStrip } from '../components/parcels/ParcelStatsStrip';
import { ParcelTable } from '../components/parcels/ParcelTable';
import { Button } from '../components/ui/Button';
import { Card, EmptyState, Spinner } from '../components/ui/Surface';

export function CustomerDashboardPage() {
  const { session } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<'ALL' | ParcelStatus>('ALL');
  const [search, setSearch] = useState('');
  const [selectedParcel, setSelectedParcel] = useState<ParcelResponse | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ParcelResponse | null>(null);

  const isAdmin = session?.role === 'ADMIN';

  const parcelsQuery = useQuery({
    queryKey: ['parcels', 'mine'],
    queryFn: getMyParcels,
  });

  const cancelMutation = useMutation({
    mutationFn: (trackingNumber: string) =>
      isAdmin ? cancelParcelAdmin(trackingNumber) : cancelOwnParcel(trackingNumber),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['parcels', 'mine'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'parcels'] });
      queryClient.invalidateQueries({ queryKey: ['tracking', updated.trackingNumber] });
      showToast({
        tone: 'success',
        title: 'Parcel cancelled',
        description: `${updated.trackingNumber} is now marked as Cancelled.`,
      });
      setCancelTarget(null);
      if (selectedParcel?.trackingNumber === updated.trackingNumber) {
        setSelectedParcel(updated);
      }
    },
    onError: (error) => {
      showToast({
        tone: 'error',
        title: 'Cancellation failed',
        description: error instanceof ApiError ? error.message : 'Please try again.',
      });
    },
  });

  const parcels = parcelsQuery.data ?? [];

  const stats = useMemo(() => {
    const active = parcels.filter((p) => !isTerminalStatus(p.status)).length;
    const delivered = parcels.filter((p) => p.status === 'DELIVERED').length;
    const cancelled = parcels.filter((p) => p.status === 'CANCELLED').length;
    return [
      {
        label: 'Total Parcels',
        value: parcels.length,
        icon: <Package className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-[#141516]/8 text-[#141516]/80',
      },
      {
        label: 'Active',
        value: active,
        icon: <Truck className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-[#e2dedd] text-[#0a0b0c]',
      },
      {
        label: 'Delivered',
        value: delivered,
        icon: <CheckCircle2 className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600',
      },
      {
        label: 'Cancelled',
        value: cancelled,
        icon: <Ban className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600',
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
        parcel.senderName.toLowerCase().includes(term) ||
        parcel.pickupAddress.toLowerCase().includes(term) ||
        parcel.deliveryAddress.toLowerCase().includes(term)
      );
    });
  }, [parcels, statusFilter, search]);

  const canCancel = (parcel: ParcelResponse): boolean => {
    if (isAdmin) return !isTerminalStatus(parcel.status);
    return parcel.status === 'BOOKED';
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display uppercase text-2xl font-bold tracking-tight text-[#141516] sm:text-3xl">
            My Parcels
          </h1>
          <p className="mt-1 text-sm text-[#141516]/65">
            Track your shipments, inspect status timelines, or book a new parcel.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => parcelsQuery.refetch()}
            isLoading={parcelsQuery.isFetching}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
          <Link to="/parcels/new">
            <Button>
              <Plus className="h-4 w-4" />
              Book Parcel
            </Button>
          </Link>
        </div>
      </header>

      <ParcelStatsStrip stats={stats} />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#141516]/14 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', ...ALL_PARCEL_STATUSES] as const).map((status) => (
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
              placeholder="Search tracking ID, recipient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#141516]/20 bg-white pr-3 pl-9 text-sm text-[#141516] placeholder:text-[#8f8b8a]/80 focus:border-[#0a0b0c] focus:ring-2 focus:ring-[#0a0b0c]/15 focus:outline-none"
            />
          </div>
        </div>

        {parcelsQuery.isLoading ? (
          <Spinner label="Loading your parcels..." />
        ) : parcelsQuery.isError ? (
          <EmptyState
            icon={<Ban className="h-6 w-6 text-rose-500" />}
            title="Could not load parcels"
            description={
              parcelsQuery.error instanceof Error
                ? parcelsQuery.error.message
                : 'An unexpected error occurred.'
            }
            action={
              <Button variant="secondary" onClick={() => parcelsQuery.refetch()}>
                Try Again
              </Button>
            }
          />
        ) : filteredParcels.length === 0 ? (
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title={parcels.length === 0 ? 'No parcels yet' : 'No matching parcels'}
            description={
              parcels.length === 0
                ? 'Book your first parcel to get an instant tracking number.'
                : 'Try adjusting your search query or status filter.'
            }
            action={
              parcels.length === 0 ? (
                <Link to="/parcels/new">
                  <Button>
                    <Plus className="h-4 w-4" />
                    Book Your First Parcel
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setStatusFilter('ALL');
                    setSearch('');
                  }}
                >
                  Clear Filters
                </Button>
              )
            }
          />
        ) : (
          <ParcelTable
            parcels={filteredParcels}
            onSelectParcel={setSelectedParcel}
            renderActions={(parcel) => (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedParcel(parcel)}
                >
                  Details
                </Button>
                {canCancel(parcel) ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCancelTarget(parcel)}
                    className="border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    Cancel
                  </Button>
                ) : null}
              </>
            )}
          />
        )}
      </Card>

      <ParcelDetailDrawer
        parcel={selectedParcel}
        onClose={() => setSelectedParcel(null)}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this parcel?"
        description={
          cancelTarget
            ? `Parcel ${cancelTarget.trackingNumber} will be permanently marked as Cancelled and cannot be resumed.`
            : ''
        }
        confirmLabel="Cancel Parcel"
        isLoading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget.trackingNumber);
        }}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
